import { useDispatch, useSelector } from "react-redux";
import styles from "./TopBar.module.sass";
import { AiFillProject, AiOutlineUser } from "react-icons/ai";
import { RootState } from "../../store/store";
import { useEffect, useState } from "react";
import { auth, db } from "../../firebase";
import DropDown from "../../UI/DropDown/DropDown";
import { signOut } from "firebase/auth";
import { removeUser, setUserProjectId } from "../../store/reducers/userSlice";
import Loader from "../../UI/Loader/Loader";
import { useNavigate } from "react-router-dom";
import { useGetProjectByIdMutation } from "../../store/userApi";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";
import logo from "../../assets/logo.svg";

const TopBar = () => {
    const user = useSelector((state: RootState) => state.user);
    const [title, setTitle] = useState<string>("");
    const [userDropDown, setUserDropDown] = useState<boolean>(false);
    const [getProject] = useGetProjectByIdMutation();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        const getTitle = async () => {
            if (user.userProjectId) {
                const proj = await getProject({
                    userProjectId: user.userProjectId,
                });
                setTitle(proj.data?.title as string);
            }
    };
        try {
            getTitle();
        } catch (err) {
            console.log(err);
        }
    }, [user.userProjectId, getProject]);
    useEffect(() => {
            document.title = title
    }, [title])

    const userSignOut = async () => {
        try {
            await signOut(auth);
            dispatch(removeUser());
            navigate("/login");
        } catch (err) {
            console.log(err, "sign out error");
        }
    };

    const leaveProject = async () => {
        try {
            await deleteDoc(
                doc(
                    db,
                    "projects",
                    user.userProjectId as string,
                    "users",
                    user.id as string
                )
            );
            await updateDoc(doc(db, "users", user.id as string), {
                userProjectId: null,
            });
            dispatch(setUserProjectId(null));
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <div className={styles.wrapper}>
            <div className={styles.left_side}>
                {user.userProjectId && (
                    <div
                        onClick={() => navigate("/feed")}
                        className={styles.project_title}
                    >
                        <img src={logo} alt="logo" />
                        <AiFillProject />/{title ? title : <Loader />}
                        <div className={styles.project_id}>
                            {" "}
                            ({user.userProjectId})
                        </div>
                    </div>
                )}
            </div>
            <div className={styles.right_side}>
                <div
                    onClick={(e) => {
                        e.stopPropagation();
                        setUserDropDown(!userDropDown);
                    }}
                    className={styles.user}
                >
                    <div className={styles.user_name}>{user.name}</div>
                    <DropDown
                        setVisible={setUserDropDown}
                        visible={userDropDown}
                        side="left"
                        body={
                            <div className={styles.user_dropdown}>
                                <div
                                    onClick={userSignOut}
                                    className={styles.user_dropdown_item}
                                >
                                    Log-out
                                </div>
                                <div
                                    onClick={leaveProject}
                                    className={styles.user_dropdown_item}
                                >
                                    Leave project
                                </div>
                            </div>
                        }
                    />
                    <AiOutlineUser className={styles.user_icon} />
                </div>
            </div>
        </div>
    );
};

export default TopBar;
