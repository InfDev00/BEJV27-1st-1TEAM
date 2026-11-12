import styles from './Button.module.css'

// ── 공용 버튼 ──
//  variant
//  primary     : 라임 채움        (등록하기, 로그인, 검색)
//  secondary   : 회색 테두리       (취소, 초기화, 수정)
//  lime        : 라임 테두리       (중복확인, 임시 저장, MVP 선정)
//  danger      : 빨강 테두리       (회원 탈퇴, 게시글 삭제, MVP 해제)
//  dangerFill  : 빨강 채움         (모달 안의 최종 삭제 · 탈퇴 · 정지)
//  ghost       : 테두리 없음       (글자 버튼 : 수정 · 삭제 · 신고)
//  fullWidth   : 가로 꽉 채우기
//  size        : sm(32px) | md(40px, 기본) | lg(48px)
//  ...rest     : onClick, disabled, type 등 button 속성 그대로
//
// 사용 예 : <Button variant="lime" size="sm" onClick={handleCheck}>중복확인</Button>
export default function Button({
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    type = 'button', // form 안에서 기본값 submit 이 되는 실수 방지
    className = '',
    children,
    ...rest
}) {
    const classNames = [styles.button, styles[variant], styles[size], fullWidth ? styles.fullWidth : '', className]
        .filter(Boolean)
        .join(' ')

    return (
        <button type={type} className={classNames} {...rest}>
            {children}
        </button>
    )
}
