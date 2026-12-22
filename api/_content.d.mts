export declare const sample: {
  actions: string[];
  doubts: string[];
  distraction: string;
  lines: string[];
  action: string;
};

export type Content = typeof sample;

export declare function valid(v: unknown): v is Content;
