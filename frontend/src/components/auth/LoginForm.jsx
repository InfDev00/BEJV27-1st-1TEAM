import { useState } from 'react'
import { Link } from 'react-router-dom'
import { login as loginApi } from '../../api/authApi'
import { getErrorMessage, getErrorStatus } from '../../api/client'
import { useAuth } from '../../contexts/useAuth'
import Button from '../common/Button'
import Input from '../common/Input'
import styles from './Auth.module.css'

export default function LoginForm({ onSuccess }) {
    const { login } = useAuth()
    const [form, setForm] = useState({ email: '', password: '' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)


    const handleChange = (e) => {
        const { name, value } = e.target
        setForm((prev) => ({ ...prev, [name]: value }))
        if (error) {
            setError('')
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!form.email || !form.password) {
            setError('이메일과 비밀번호를 입력해 주세요') // 요청 전에 프론트에서 먼저 막기
            return
        }
        setLoading(true)
        setError('')
        try {
            // loginAPi -> token: string, user: { id: number, nickname: string, role: number}
            const { token, user } = await loginApi(form) // api에서 token, user 받아와서
            login(token, user) // Provider 함수 호출
            onSuccess()
        } catch (err) {
            const status = getErrorStatus(err)
            if (status === 401) {
                setError('이메일 또는 비밀번호를 확인하세요.')
            }
            else if (status === 403) {
                setError('이용이 제한된 계정입니다.')
            }
            else { setError(getErrorMessage(err, '로그인에 실패했습니다.')) }
        } finally {
            setLoading(false)
        }
    }

    return (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <h1 style={{ margin: 0, fontSize: 24 }}>로그인</h1>
            <Input label="이메일" name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" />
            <Input
                label="비밀번호"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                
                
            />
            <p role='alert' className={styles.error}>{error}</p>
            <Button type="submit" size="lg" fullWidth disabled={loading}>
                {loading ? '로그인 중…' : '로그인'}
            </Button>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--color-text-muted)', textAlign: 'center' }}>
                mock 계정 : test@bugym.com / test1234 · 관리자 admin@bugym.com / admin1234
            </p>
            <p style={{ margin: 0, fontSize: 14, textAlign: 'center', color: 'var(--color-text-muted)' }}>
                아직 회원이 아니신가요?{' '}
                <Link to="/signup" style={{ color: 'var(--color-lime)', fontWeight: 700, textDecoration: 'underline' }}>
                    회원가입
                </Link>
            </p>
        </form>
    )
}