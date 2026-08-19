export interface EditorialQAIssue {
  severity: "warning" | "error";
  code: string;
  message: string;
  location?: string;
  autoFixed: boolean;
}

export interface EditorialQA {
  passed: boolean;
  warnings: EditorialQAIssue[];
  errors: EditorialQAIssue[];
  recommendations: string[];
}
