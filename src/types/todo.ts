export interface Todo {
  id: string;
  title: string;
  isCompleted: boolean;
  createdAt: string;
}

export interface TodoPage {
  items: Todo[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface CreateTodoInput {
  title: string;
}

export interface UpdateTodoInput {
  title: string;
  isCompleted: boolean;
}
