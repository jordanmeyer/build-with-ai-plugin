// Import an approved local portrait here if the student supplied one.
export type ResumeLink = { label: string; href: string };

type Entry = {
  id?: string;
  organization?: string;
  title?: string;
  date?: string;
  detail?: string;
  paragraphs?: string[];
  bullets?: (string | { text: string; id?: string; link?: ResumeLink })[];
  link?: ResumeLink;
};

type Resume = {
  portrait?: string;
  location?: string;
  contacts?: ResumeLink[];
  profiles?: ResumeLink[];
  featuredWork?: ResumeLink;
  sections: { title: string; entries: Entry[] }[];
};

// Keep the attachment's section order. Omit optional fields until approved.
export const resume: Resume = { sections: [] };
