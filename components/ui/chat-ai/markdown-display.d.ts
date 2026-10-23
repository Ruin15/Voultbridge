declare module 'react-native-markdown-display' {
  import type { ComponentType, ReactNode } from 'react';

  export type MarkdownNode = {
    key: string;
    content: string;
    index?: number;
    type?: string;
  };

  export type MarkdownRule = (
    node: MarkdownNode,
    children: ReactNode[],
    parent?: MarkdownNode
  ) => ReactNode;

  export type MarkdownRules = Record<string, MarkdownRule>;

  type MarkdownProps = {
    children: ReactNode;
    rules?: MarkdownRules;
  };

  const Markdown: ComponentType<MarkdownProps>;
  export default Markdown;
}
