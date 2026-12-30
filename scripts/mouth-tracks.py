# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy>=2", "scipy>=1.14", "sherpa-onnx==2.0.4", "soundfile>=0.13"]
# ///
"""Works out when Karl is talking in every clip and writes lib/mouth-tracks.json.

    uv run scripts/mouth-tracks.py <working-folder>

The clips and the voice model are downloaded to the working folder the first
time. Karl reads the clue in the question clips, so the voice that fills most of
them is his. Each moment of every clip is then compared with that voice.
"""

import json
import sys
import urllib.error
import urllib.request
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import sherpa_onnx
import soundfile
from scipy.ndimage import median_filter
from scipy.signal import resample_poly

CLIPS_URL = "https://pub-28f3be4d403e42d09e69bafe4ec255bf.r2.dev"
MODEL_URL = (
    "https://github.com/k2-fsa/sherpa-onnx/releases/download/"
    "speaker-recongition-models/wespeaker_en_voxceleb_resnet34.onnx"
)
OUTPUT = Path(__file__).parent.parent / "lib" / "mouth-tracks.json"

SAMPLE_RATE = 16_000
TRACK_RATE = 20  # Matches mouthTrackRate in lib/clip.ts.
WINDOW = int(1.2 * SAMPLE_RATE)
STEP = int(0.2 * SAMPLE_RATE)
# Similarity to Karl's voice, halfway between his clips and everyone else's.
KARL_SIMILARITY = 0.32
QUIET = 0.12


def download(url: str, path: Path) -> bool:
    if path.exists():
        return True
    path.parent.mkdir(parents=True, exist_ok=True)
    try:
        # The clip storage turns away urllib's default user agent.
        request = urllib.request.Request(url, headers={"User-Agent": "mouth-tracks"})
        with urllib.request.urlopen(request) as response:
            path.write_bytes(response.read())
    except urllib.error.HTTPError as error:
        if error.code == 404:
            return False
        raise
    return True


def load_clip(path: Path) -> np.ndarray:
    samples, rate = soundfile.read(path, dtype="float32", always_2d=True)
    return resample_poly(samples.mean(axis=1), SAMPLE_RATE, rate).astype("float32")


def get_loudness(samples: np.ndarray) -> np.ndarray:
    """Loudness of each track step, where 1 is about as loud as the clip gets."""
    size = SAMPLE_RATE // TRACK_RATE
    padded = np.pad(samples, (0, -len(samples) % size))
    loudness = np.sqrt((padded.reshape(-1, size) ** 2).mean(axis=1))
    return loudness / max(np.quantile(loudness, 0.95), 1e-6)


def analyse(job: tuple[Path, Path]) -> tuple[np.ndarray, np.ndarray]:
    path, model = job
    samples = load_clip(path)
    extractor = sherpa_onnx.SpeakerEmbeddingExtractor(
        sherpa_onnx.SpeakerEmbeddingExtractorConfig(model=str(model), num_threads=1)
    )
    padded = np.pad(samples, WINDOW // 2)
    voices = []
    for start in range(0, len(samples), STEP):
        stream = extractor.create_stream()
        stream.accept_waveform(SAMPLE_RATE, padded[start : start + WINDOW])
        stream.input_finished()
        voice = np.array(extractor.compute(stream))
        voices.append(voice / np.linalg.norm(voice))
    return get_loudness(samples), np.array(voices)


def find_karl(voices: np.ndarray) -> np.ndarray:
    """Averages the question clips, dropping the least similar 30% each time."""
    karl = voices.mean(axis=0)
    for _ in range(8):
        similarity = voices @ karl
        karl = voices[similarity > np.quantile(similarity, 0.3)].mean(axis=0)
        karl /= np.linalg.norm(karl)
    return karl


def make_track(loudness: np.ndarray, voices: np.ndarray, karl: np.ndarray) -> str:
    similarity = median_filter(voices @ karl, size=3, mode="nearest")
    step_times = np.arange(len(voices)) * STEP / SAMPLE_RATE
    times = (np.arange(len(loudness)) + 0.5) / TRACK_RATE
    is_karl = np.interp(times, step_times, similarity) > KARL_SIMILARITY
    openness = np.clip((loudness - QUIET) / (1 - QUIET), 0, 1) ** 0.7
    return "".join(str(round(9 * value)) for value in openness * is_karl)


def main() -> None:
    folder = Path(sys.argv[1])
    model = folder / "voice-model.onnx"
    if not download(MODEL_URL, model):
        raise SystemExit("The voice model has moved")

    clips: dict[str, list[Path]] = {"answer": [], "question": []}
    for kind, paths in clips.items():
        while True:
            name = f"rockbuster-{len(paths) + 1:03}-{kind}.mp3"
            if not download(f"{CLIPS_URL}/{name}", folder / "clips" / name):
                break
            paths.append(folder / "clips" / name)

    jobs = [(path, model) for paths in clips.values() for path in paths]
    with ProcessPoolExecutor(max_workers=6) as pool:
        results = dict(zip((path for path, _ in jobs), pool.map(analyse, jobs)))

    karl = find_karl(np.concatenate([results[path][1] for path in clips["question"]]))
    tracks = {
        kind: [make_track(*results[path], karl) for path in paths]
        for kind, paths in clips.items()
    }
    OUTPUT.write_text(json.dumps(tracks, indent=2) + "\n")


if __name__ == "__main__":
    main()
