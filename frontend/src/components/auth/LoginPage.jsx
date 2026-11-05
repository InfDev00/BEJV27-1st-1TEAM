import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { login as loginApi } from '../api/authApi'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../contexts/useAuth'
import Button from '../components/common/Button'
import Input from '../components/common/Input'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { login } = useAuth() // Provider 함수 받기
  const navigate = useNavigate()
  const location = useLocation()
  // PrivateRoute 가 넘겨준 "원래 가려던 주소". 없으면 메인으로
  const from = location.state?.from?.pathname || '/'

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }


  const handleSubmit = async (e) => {
    e.preventDefault() // form 기본 동작(페이지 새로고침) 막기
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
      navigate(from, { replace: true }) // from 주소로 페이지 이동 replace : 뒤로가기로 로그인 화면에 다시 안 오게
    } catch (err) {
      setError(getErrorMessage(err, '로그인에 실패했어요'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        width: '100%',
        maxWidth: 420,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        padding: 32,
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      <h1 style={{ margin: 0, fontSize: 24 }}>로그인</h1>
      <Input label="이메일" name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" />
      <Input
        label="비밀번호"
        name="password"
        type="password"
        value={form.password}
        onChange={handleChange}
        autoComplete="current-password"
        error={error}
      />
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
