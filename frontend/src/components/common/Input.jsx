import { useId } from 'react'
import styles from './Input.module.css'

// ── 공용 입력칸 (라벨 + 입력 + 안내/에러/성공 메시지) ──
// label     : 위에 표시될 이름
// hint      : 라벨 옆 회색 규칙 안내 (예 : "8~20자 · 영문+숫자")
// error     : 에러 메시지 (빨간 테두리 + 빨간 글씨)
// success   : 성공 메시지 (라임, 중복확인 통과 등)
// helper    : 기본 안내 문구 (에러 · 성공이 없을 때만)
// action    : 입력칸 오른쪽에 붙일 요소 (중복확인 버튼 등)
// multiline : true 면 textarea (답변 작성, 추가 코멘트)
// maxLength + showCount : 글자 수 "n / max" 표시
// ...rest   : value, onChange, type, placeholder, name 등 그대로 전달
//
// 사용 예 :
// <Input label="이메일" name="email" value={form.email} onChange={handleChange}
//        error={errors.email} success={emailOk && '사용 가능한 이메일입니다'}
//        action={<Button variant="lime">중복확인</Button>} />
export default function Input({
  label,
  hint,
  error,
  success,
  helper,
  action,
  multiline = false,
  showCount = false,
  id,
  className = '',
  ...rest
}) {
  // useId : 라벨과 입력칸을 연결할 고유 id 자동 생성 (같은 컴포넌트를 여러 번 써도 안 겹침)
  const autoId = useId()
  const inputId = id || autoId
  const messageId = `${inputId}-message`

  const message = error || success || helper
  const messageClass = error ? styles.error : success ? styles.success : styles.helper
  const Field = multiline ? 'textarea' : 'input'
  const length = String(rest.value ?? '').length

  return (
    <div className={`${styles.field} ${className}`}>
      {label && (
        <div className={styles.labelRow}>
          <label htmlFor={inputId} className={styles.label}>
            {label}
          </label>
          {hint && <span className={styles.hint}>{hint}</span>}
        </div>
      )}
      <div className={styles.row}>
        <Field
          id={inputId}
          className={`${styles.input} ${multiline ? styles.textarea : ''} ${error ? styles.inputError : ''}`}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? messageId : undefined}
          {...rest}
        />
        {action}
      </div>
      {(message || showCount) && (
        <div className={styles.bottom}>
          {message ? (
            <p id={messageId} className={messageClass}>
              {message}
            </p>
          ) : (
            <span />
          )}
          {showCount && rest.maxLength && (
            <span className={styles.count}>
              {length} / {rest.maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
