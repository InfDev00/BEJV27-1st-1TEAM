import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import styles from './SignupPage.module.css'
import { validateEmail, validatePassword, validateNickname } from '../utils/validators'
import { checkEmail, checkNickname, signup } from '../api/userApi'
import { getErrorMessage, getErrorStatus } from '../api/client'
import { useToast } from '../contexts/useToast'

export default function SignupPage() {

    const [form, setForm] = useState({ email: '', password: '', nickname: '', agree: false })
    const [emailCheck, setEmailCheck] = useState('idle')        // 서버 응답
    const [nicknameCheck, setNicknameCheck] = useState('idle')  // 서버 응답
    const [submitting, setSubmitting] = useState(false)         // 요청 중
    const { showToast } = useToast()
    const navigate = useNavigate()
    const [touched, setTouched] = useState({ email: false, password: false, nickname: false })

    const handleBlur = (e) => {
        const { name } = e.target
        setTouched((prev) => ({ ...prev, [name]: true }))
    }

    const errors = {
        email: touched.email ? validateEmail(form.email) : '',
        password: touched.password ? validatePassword(form.password) : '',
        nickname: touched.nickname ? validateNickname(form.nickname) : '',
    }

    const canSubmit =
        emailCheck === 'ok' &&
        nicknameCheck === 'ok' &&
        validatePassword(form.password) === '' &&
        form.agree &&
        !submitting
    const handleChange = (e) => {
        const { name, checked, value, type } = e.target
        setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
        if (name === 'email') {
            setEmailCheck('idle')
        }
        if (name === 'nickname') {
            setNicknameCheck('idle')
        }
    }

    const handleCheckEmail = async () => {
        setEmailCheck('checking')
        try {
            await checkEmail(form.email);
            setEmailCheck('ok')
        } catch (err) {
            if (getErrorStatus(err) === 409) {
                setEmailCheck('taken')
            } else {
                showToast(getErrorMessage(err), 'error')
                setEmailCheck('idle')
            }
        }
    }
    const handleCheckNickname = async () => {
        setNicknameCheck('checking')
        try {
            await checkNickname(form.nickname);
            setNicknameCheck('ok')
        } catch (err) {
            if (getErrorStatus(err) === 409) {
                setNicknameCheck('taken')
            } else {
                showToast(getErrorMessage(err), 'error')
                setNicknameCheck('idle')
            }
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!canSubmit) return
        setSubmitting(true)
        try {
            await signup({ email: form.email, password: form.password, nickname: form.nickname })
            showToast('가입이 완료되었습니다')
            navigate('/login')
        } catch (err) {
            if (getErrorStatus(err) === 409) {
                if (getErrorMessage(err).includes('이메일')) {
                    setEmailCheck('taken')
                } else {
                    setNicknameCheck('taken')
                }
            } else {
                showToast(getErrorMessage(err), 'error')
            }
        } finally {
            setSubmitting(false)
        }
    }
    return (
        <form className={styles.card} onSubmit={handleSubmit} noValidate>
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
                placeholder="example@bugym.com"
                action={<Button
                    variant="lime"
                    onClick={handleCheckEmail}
                    disabled={validateEmail(form.email) !== '' || emailCheck === 'checking'}
                >
                    {emailCheck === 'checking' ? '확인 중...' : '중복확인'}
                </Button>
                }
                success={emailCheck === 'ok' ? '사용 가능한 이메일입니다' : ''}
                error={errors.email || (emailCheck === 'taken' ? '사용 중인 이메일입니다' : '')}
                autoFocus
                onBlur={handleBlur}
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
                placeholder="비밀번호"
                hint="8~20자 · 영문/숫자/특수문자 · 공백 불가"

            />
            <Input
                label="닉네임"
                name="nickname"
                type="text"
                value={form.nickname}
                onChange={handleChange}
                placeholder="닉네임"
                action={<Button
                    variant="lime"
                    onClick={handleCheckNickname}
                    disabled={validateNickname(form.nickname) !== '' || nicknameCheck === 'checking'}
                >
                    {nicknameCheck === 'checking' ? '확인 중...' : '중복확인'}
                </Button>
                }
                success={nicknameCheck === 'ok' ? '사용 가능한 닉네임입니다' : ''}
                error={errors.nickname || (nicknameCheck === 'taken' ? '사용 중인 닉네임입니다' : '')}
                onBlur={handleBlur}
                hint="2~30자 · 한글·영문·숫자만 입력"
            />

            <label className={styles.agree}>
                <input type="checkbox" name="agree" checked={form.agree} onChange={handleChange} />
                [필수] 개인정보 수집 · 이용 동의
            </label>

            <Button 
                type="submit" 
                size="lg" 
                fullWidth
                disabled={!canSubmit}
                >
                {submitting ? '가입 중...' : '가입하기'}
            </Button>
            <p className={styles.bottom}>
                이미 회원이신가요? <Link to="/login">로그인</Link>
            </p>

        </form>
    )
}