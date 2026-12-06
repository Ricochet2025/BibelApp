import type { ImageSourcePropType } from "react-native";
import type { FigureMention } from "./figureMentions";
import type { HistoricalEdition } from "./readingEditions";
import { classicImageFiles } from "./classicImageFiles";
import illustratedPortraits from "./figurePortraitContent.json";
import { portraitFiles, sceneFiles } from "./figurePortraitFiles";

type FigureImages = { source: ImageSourcePropType; thumbnail: ImageSourcePropType };
type FigureScene = FigureImages & { key: string; title: string; reference: string; description: string };
type Phase = { label: string; ref: string; text: string; textLinks?: FigureMention[] };
type Relation = {
  target: string; kind: string; ref?: string;
  uncertain?: boolean; note?: string;
};
export type FigureExcerpt = { ref: string; text: string; links?: FigureMention[] }
  & ({ edition?: undefined } | { edition: HistoricalEdition; bookId: string; section: number });
type Dossier = {
  id: string; name: string; aliases: string[]; type: string; description: string; descriptionLinks?: FigureMention[];
  phases: Phase[]; family: Relation[]; incoming: string[]; refs: string[];
  refExcerpt: "" | FigureExcerpt;
  role?: string; identityNote?: string; parallelRefs?: string[]; additionalNotes?: string[];
};
export type FigurePortrait = Dossier & {
  portrait?: FigureImages & { phase: string; ref: string };
  scenes: FigureScene[];
};

function sceneImages(key: string): FigureImages {
  const scene = sceneFiles[key];
  if (scene) return scene;
  const classic = classicImageFiles[key];
  if (!classic) throw new Error(`Kein Bild für Szene ${key}`);
  return { source: classic.source, thumbnail: classic.thumbnail?.source ?? classic.source };
}

let directory: Map<string, FigurePortrait> | undefined;
export function getFigureById(id: string): FigurePortrait | undefined {
  const { redirects }: { redirects: Record<string, string> } = require("./figureDossiers.json");
  return getFigureDirectory().get(redirects[id] ?? id);
}

export function getFigureDirectory(): ReadonlyMap<string, FigurePortrait> {
  if (directory) return directory;
  // Load the reader edition only when the figure directory is opened.
  const library: {
    figuren: (Dossier & { artwork: number[] })[];
    motive: Record<string, { title: string; reference: string; description?: string }>;
  } = require("./figureDossiers.json");
  const illustrated = new Map(illustratedPortraits.map((figure) => [figure.id, figure]));
  const result = new Map<string, FigurePortrait>();
  for (const { artwork, ...person } of library.figuren) {
    const featured = illustrated.get(person.id);
    const images = portraitFiles[person.id];
    const portrait = featured && images ? { ...featured.portrait, ...images } : undefined;
    const scenes = (featured?.scenes ?? []).map((scene) => ({ ...scene, ...sceneImages(scene.key) }));
    for (const motif of artwork) {
      const key = "motif-" + String(motif).padStart(3, "0");
      if (scenes.some((scene) => scene.key === key)) continue;
      const { title, reference, description } = library.motive[motif];
      scenes.push({ key, title, reference, description: description ?? "", ...sceneImages(key) });
    }
    result.set(person.id, { ...person, name: featured?.name ?? person.name,
      aliases: featured?.aliases ?? person.aliases, portrait, scenes });
  }
  directory = result;
  return result;
}
