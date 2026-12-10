export type TUser = {
    userId: string;
    role: "client" | "performer" | "tester" | "owner" | null;
    displayName: string;
    userProjectId: null;
    photoURL: string;
};

export type TComment = {
    comment: string;
    senderid: string;
    senderName: string;
    createdAt: string;
};

export type TTask = {
    clientId: string;
    performerId: string;
    testerId: string;
    description: string;
    createdAt: string;
    deadline: string;
    comments: TComment[];
    status: TaskStatus;
    folder: string;
    id: string;
};

export const TASK_STATUSES = ["Todo", "In Progress", "In Review", "Done"] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export type TProject = {
    title: string;
    ownerId: string;
    users: TUser[];
    tasks: TTask[];
};

export type IProjects = IProjects[];
