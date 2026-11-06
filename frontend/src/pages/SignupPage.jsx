import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import styles from './SignupPage.module.css'
import { validateEmail, validatePassword, validateNickname } from '../utils/validators'

export default function SignupPage() {

    const [form, setForm] = useState({ email: '', password: '', nickname: '', agree: false })
    /*
    const [emailCheck, setEmailCheck] = useState('idle')        // 서버 응답
    const [nicknameCheck, setNicknameCheck] = useState('idle')  // 서버 응답
    const [submitting, setSubmitting] = useState(false)         // 요청 중
    */
    const [touched, setTouched] = useState({email: false, password: false, nickname: false})

    const handleBlur = (e) => {
        const {name} = e.target
        setTouched((prev) => ({ ...prev, [name]: true}))
    }

    const errors = {
        email: touched.email ? validateEmail(form.email) : '',
        password: touched.password ? validatePassword(form.password) : '',
        nickname: touched.nickname ? validateNickname(form.nickname) : '',
    }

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
                autoFocus
                onBlur={handleBlur}
                error={errors.email}
            />
            <Input
                label="비밀번호"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                onBlur={handleBlur}
                error={errors.password}
                hint="8~20자 · 영문/숫자/특수문자 · 공백 불가"

            />
            <Input
                label="닉네임"
                name="nickname"
                type="text"
                value={form.nickname}
                onChange={handleChange}
                action={<Button variant="lime">중복확인</Button>}
                onBlur={handleBlur}
                error={errors.nickname}
                hint="2~30자 · 한글·영문·숫자만 입력"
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