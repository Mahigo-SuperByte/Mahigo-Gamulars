/* eslint-disable @typescript-eslint/no-explicit-any */
declare const puter: {
  ai: {
    chat: (prompt: string, options?: any) => Promise<any>;
    txt2img: (prompt: string, options?: any) => Promise<HTMLImageElement | string>;
    img2txt?: (image: any, prompt?: string) => Promise<string>;
  };
  ui?: any;
  auth?: any;
};

interface Window {
  puter?: typeof puter;
}
