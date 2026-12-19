export const MESSAGE_TYPES = {
  ANALYZE_PAGE_REQUEST: "ANALYZE_PAGE_REQUEST",
  PAGE_INFO_RESULT: "PAGE_INFO_RESULT",
  PAGE_INFO_ERROR: "PAGE_INFO_ERROR",
  AUDIT_RESULT: "AUDIT_RESULT",
} as const;

export type MessageType = (typeof MESSAGE_TYPES)[keyof typeof MESSAGE_TYPES];

export interface PageInfo {
  url: string;
  title: string;
}

export interface AnalyzePageRequestMessage {
  type: typeof MESSAGE_TYPES.ANALYZE_PAGE_REQUEST;
}

export interface PageInfoResultMessage {
  type: typeof MESSAGE_TYPES.PAGE_INFO_RESULT;
  payload: PageInfo;
}

export interface PageInfoErrorMessage {
  type: typeof MESSAGE_TYPES.PAGE_INFO_ERROR;
  payload: { reason: string };
}

export type ExtensionMessage =
  | AnalyzePageRequestMessage
  | PageInfoResultMessage
  | PageInfoErrorMessage;
