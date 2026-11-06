import BugMark from "../common/BugMark";
import styles from "./Auth.module.css";

export default function LoginIntro() {
  return (
    <section className={styles.intro}>
      <p className={styles.eyebrow}>COMMUNITY / Q&A</p>

      <h2 className={styles.mainTitle}>
        작은 질문이 모여
        <br />더 강한 나를 만든다.
      </h2>

      <p className={styles.subTitle}>
        운동에 대해 몰라도 괜찮아요,
        <br />
        고르기만 하면 질문이 완성돼요.
      </p>

      <BugMark size={200} />
    </section>
  );
}
