import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import styles from './SignupPage.module.css'

export default function SignupPage() {

    const [form, setForm] = useState({ email: '', password: '', nickname: '', agree: false })
    /*
    const [emailCheck, setEmailCheck] = useState('idle')        // 서버 응답
    const [nicknameCheck, setNicknameCheck] = useState('idle')  // 서버 응답
    const [submitting, setSubmitting] = useState(false)         // 요청 중
    */

    const handleChange = (e) => {
        const { name, checked, value, type } = e.target
        setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    }
    return (
        <form className={styles.card} onSubmit={(e) => e.preventDefault()}>
            <div>
                <div className={styles.eyebrow}>JOIN buGym</div>
                <h1 className={styles.title}>회원가입</h1>
            </div>

            <Input
                label="이메일"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                action={<Button variant="lime">중복확인</Button>}
                autoFocus />
            <Input
                label="비밀번호"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                hint="8~20자 · 공백은 사용 불가입니다"
            />
            <Input
                label="닉네임"
                name="nickname"
                type="text"
                value={form.nickname}
                onChange={handleChange}
                action={<Button variant="lime">중복확인</Button>}
                hint="2~30자 · 한글·영문·숫자만 입력해주세요"
            />

            <label className={styles.agree}>
                <input type="checkbox" name="agree" checked={form.agree} onChange={handleChange} />
                [필수] 개인정보 수집 · 이용 동의
            </label>

            <Button type="submit" size="lg" fullWidth>
                가입하기
            </Button>
            <p className={styles.bottom}>
                이미 회원이신가요? <Link to="/login">로그인</Link>
            </p>

        </form>
    )
}