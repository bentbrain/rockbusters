/// <reference types="vite/client" />
import gabaritoUrl from "@/app/fonts/gabarito-latin.woff2?url";
import "@/app/globals.css";
import type { ComponentType } from "react";
import { StrictMode } from "react";
import { flushSync } from "react-dom";
import type { Root } from "react-dom/client";
import { createRoot } from "react-dom/client";

type StoryProps = Record<string, unknown>;
type StoryModule = Record<string, ComponentType<StoryProps> | undefined>;

interface MountParams {
  props?: StoryProps;
  story: string;
}

declare global {
  interface Window {
    mount: (params: MountParams) => Promise<void>;
    unmount: () => Promise<void>;
  }
}

const stories = import.meta.glob<StoryModule>("../../components/**/*.story.tsx");

// Story ids are the story file path from the project root, without the
// `.story.tsx` extension, plus the export name: `components/ui/button/Disabled`.
// Any unique suffix also resolves, such as `button/Disabled`.
function getStoryFileId(file: string) {
  return file.replace(/^(\.\.\/)+/, "").replace(/\.story\.tsx$/, "");
}

async function resolveStory(storyId: string) {
  const separator = storyId.lastIndexOf("/");
  const path = storyId.slice(0, separator);
  const name = storyId.slice(separator + 1);
  const file = Object.keys(stories).find((candidate) => {
    const id = getStoryFileId(candidate);
    return id === path || id.endsWith(`/${path}`);
  });
  const loadStory = file === undefined ? undefined : stories[file];
  const storyModule = loadStory === undefined ? undefined : await loadStory();

  return storyModule?.[name];
}

const rootElement = document.getElementById("root");

if (rootElement === null) {
  throw new Error("The gallery page needs a #root element.");
}

let root: Root | undefined;

// The app loads this font through next/font, which isn't available here.
const gabarito = new FontFace("Gabarito", `url(${gabaritoUrl})`, {
  weight: "400 900",
});
document.fonts.add(gabarito);
document.documentElement.style.setProperty("--font-gabarito", "Gabarito");

window.mount = async ({ props, story }) => {
  await gabarito.load();
  const Story = await resolveStory(story);

  if (Story === undefined) {
    throw new Error(`Unknown story: ${story}`);
  }

  // Reuse the root so component.update() keeps component state.
  root ??= createRoot(rootElement);
  const currentRoot = root;

  // flushSync makes a render error reject the mount call.
  flushSync(() => {
    currentRoot.render(
      <StrictMode>
        <Story {...props} />
      </StrictMode>,
    );
  });
};

window.unmount = () => {
  root?.unmount();
  root = undefined;

  return Promise.resolve();
};
