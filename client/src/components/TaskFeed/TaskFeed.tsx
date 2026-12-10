import styles from "./TaskFeed.module.sass";
import { FC, useEffect, useRef, useState } from "react";
import {
    DocumentData,
    collection,
    getDocs,
    onSnapshot,
} from "firebase/firestore";
import { db } from "../../firebase";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import Loader from "../../UI/Loader/Loader";
import { TaskStatus, TTask, TUser } from "../../interfaces/interfaces";
import TasksColumn from "../TasksColumn/TasksColumn";
import { DndContext, DragEndEvent } from "@dnd-kit/core";
import { updateTaskStatusOnServer } from "../../utils/updateTaskStatus";
import { TASK_STATUSES } from "../../interfaces/interfaces";

const TaskFeed: FC = () => {
    const user = useSelector((state: RootState) => state.user);
    const [tasks, setTasks] = useState<TTask[]>([]);
    const [users, setUsers] = useState<TUser[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const feedRef = useRef<HTMLDivElement>(null);

    const statuses = TASK_STATUSES;

    useEffect(() => {
        const getUsers = async () => {
        const projUsers = await getDocs(
            collection(db, "projects", user.userProjectId as string, "users")
        );
        const usersArr: DocumentData[] = [];

        projUsers.forEach((user) => {
            usersArr.push(user.data());
        });

        setUsers([...(usersArr as TUser[])]);
        };
        try {
            getUsers();
            const unsubscribe = onSnapshot(
                collection(
                    db,
                    "projects",
                    user.userProjectId as string,
                    "tasks"
                ),
                (docs) => {
                    if (!docs.empty) {
                        const taskArr: DocumentData[] = [];

                        docs.forEach((task) => {
                            taskArr.push({ ...task.data(), id: task.id });
                        });

                        setTasks([...(taskArr as TTask[])]);
                        if (docs.size == taskArr.length) {
                            setLoading(false);
                        }
                    } else {
                        setLoading(false);
                    }
                }
            );
            return () => unsubscribe()
        } catch (err) {
            console.log(err);
        }
    }, [user.userProjectId]);

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (!over || active.id === over.id) {
            return;
        }

        const newStatus = over.id as TaskStatus

        const currentTask = tasks.find((task) => task.id === String(active.id));

        if (!currentTask || currentTask.status === newStatus) {
            return;
        }

        const previousStatus = currentTask.status;

        const updatedTasks = tasks.map((task) =>
            task.id === String(active.id)
                ? { ...task, status: newStatus }
                : task
        );
        setTasks(updatedTasks);

        try {
            await updateTaskStatusOnServer(
                String(active.id),
                newStatus,
                user.userProjectId as string
            );
            console.log("Task status updated on server.");
        } catch (error) {
            console.error("Failed to update task on server:", error);

            const revertedTasks = tasks.map((task) =>
                task.id === String(active.id)
                    ? { ...task, status: previousStatus }
                    : task
            );
            setTasks(revertedTasks);

            alert("Error updating the task on the server. Please try again.");
        }
    };

    return (
        <div className={styles.wrapper}>
            {loading ? (
                <div className={styles.wrapper_loader}>
                    <Loader />
                </div>
            ) : (
                <DndContext onDragEnd={handleDragEnd}>
                    <div className={styles.task_feed} ref={feedRef}>
                        {statuses.map((item, index) => (
                            <div
                                key={index}
                                className={styles.task_feed_column}
                            >
                                <TasksColumn
                                    status={item}
                                    tasks={tasks}
                                    users={users}
                                />
                            </div>
                        ))}
                    </div>
                </DndContext>
            )}
        </div>
    );
};

export default TaskFeed;
