import { useLocation, useNavigate } from "react-router-dom";
import LoginIntro from "../components/auth/LoginIntro";
import styles from "./LoginPage.module.css";
import LoginForm from "../components/auth/LoginForm";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  // PrivateRoute 가 넘겨준 "원래 가려던 주소". 없으면 메인으로
  const from = location.state?.from?.pathname || "/";

  // LoginForm 이 "성공했어" 하고 부르면 실행됨
  const handleSuccess = () => {
    navigate(from, { replace: true });
  };

  return (
    <div className={styles.card}>
      <LoginIntro />
      <LoginForm onSuccess={handleSuccess} />
    </div>
  );
}
