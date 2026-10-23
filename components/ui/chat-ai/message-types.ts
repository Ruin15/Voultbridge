export type UIMessagePart =
  | { type: 'text'; text: string }
  | {
      type: 'file';
      url?: string;
      data?: string;
      mimeType?: string;
      filename?: string;
    };

export type UIMessage = {
  id: string;
  role: 'system' | 'developer' | 'user' | 'assistant';
  content?: string;
  parts?: UIMessagePart[];
};

export type FileUIPart = {
  type: 'file';
  filename?: string;
  mediaType?: string;
  url: string;
};

export type SourceDocumentUIPart = {
  type: 'source-document';
  title?: string;
  filename?: string;
  mediaType?: string;
};
