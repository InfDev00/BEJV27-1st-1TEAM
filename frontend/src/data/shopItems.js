import { getItemCategoryLabel } from '../constants/itemCategories'
// backend/db/testData.sql 의 Item 테스트 데이터와 같은 개발용 상점 목록입니다.
// 상점 목록 API가 구현되면 이 파일 대신 shopApi에서 받은 데이터를 사용합니다.
export const SHOP_ITEMS = [
    { id: 1, name: '화이트 페인트 벽', content: '밝고 깔끔한 기본형 홈짐 벽지', category: 'WALLPAPER', cost: 100, imgUrl: '/static/images/items/walls/white-painted-wall.png' },
    { id: 2, name: '노출 콘크리트 벽', content: '거친 질감이 살아 있는 인더스트리얼 벽지', category: 'WALLPAPER', cost: 160, imgUrl: '/static/images/items/walls/exposed-concrete-wall.png' },
    { id: 3, name: '다크 레드 벽돌 벽', content: '묵직한 분위기의 다크 레드 벽돌 벽지', category: 'WALLPAPER', cost: 200, imgUrl: '/static/images/items/walls/dark-red-brick-wall.png' },
    { id: 4, name: '차콜 흡음 패널 벽', content: '운동 공간의 울림을 줄여 주는 차콜 패널 벽지', category: 'WALLPAPER', cost: 260, imgUrl: '/static/images/items/walls/charcoal-acoustic-panel-wall.png' },
    { id: 5, name: '전면 거울 벽', content: '자세를 확인할 수 있는 홈짐 전면 거울', category: 'WALLPAPER', cost: 350, imgUrl: '/static/images/items/walls/full-mirror-wall.png' },
    { id: 6, name: '그레이 콘크리트 바닥', content: '단정한 회색 콘크리트 마감 바닥', category: 'FLOOR', cost: 100, imgUrl: '/static/images/items/floors/gray-concrete-floor.png' },
    { id: 7, name: '블랙 롤고무 바닥', content: '충격과 소음을 줄여 주는 검정 롤고무 바닥', category: 'FLOOR', cost: 180, imgUrl: '/static/images/items/floors/black-rubber-roll-floor.png' },
    { id: 8, name: '블랙 고무 타일 바닥', content: '교체와 관리가 편한 검정 고무 타일 바닥', category: 'FLOOR', cost: 220, imgUrl: '/static/images/items/floors/black-rubber-tile-floor.png' },
    { id: 9, name: 'EPDM 스펙클 고무 바닥', content: '라임 포인트 칩이 섞인 탄성 고무 바닥', category: 'FLOOR', cost: 280, imgUrl: '/static/images/items/floors/epdm-speckled-rubber-floor.png' },
    { id: 10, name: '우드 스튜디오 바닥', content: '따뜻한 분위기의 내구성 좋은 우드 바닥', category: 'FLOOR', cost: 300, imgUrl: '/static/images/items/floors/wood-studio-floor.png' },
    { id: 11, name: '무당벌레 알', content: '헬스하는 무당벌레로 성장하는 알', category: 'EGG', cost: 100, imgUrl: '/static/images/characters/eggs/ladybug-egg.png' },
    { id: 12, name: '사슴벌레 알', content: '헬스하는 사슴벌레로 성장하는 알', category: 'EGG', cost: 180, imgUrl: '/static/images/characters/eggs/stag-beetle-egg.png' },
    { id: 13, name: '장수풍뎅이 알', content: '헬스하는 장수풍뎅이로 성장하는 알', category: 'EGG', cost: 220, imgUrl: '/static/images/characters/eggs/rhinoceros-beetle-egg.png' },
    { id: 14, name: '장수하늘소 알', content: '헬스하는 장수하늘소로 성장하는 알', category: 'EGG', cost: 260, imgUrl: '/static/images/characters/eggs/longhorn-beetle-egg.png' },
    { id: 15, name: '장수말벌 알', content: '헬스하는 장수말벌로 성장하는 알', category: 'EGG', cost: 320, imgUrl: '/static/images/characters/eggs/hornet-egg.png' },
    { id: 16, name: '개미 알', content: '헬스하는 개미로 성장하는 알', category: 'EGG', cost: 140, imgUrl: '/static/images/characters/eggs/ant-egg.png' },
    { id: 17, name: '거미 알', content: '헬스하는 거미로 성장하는 알', category: 'EGG', cost: 300, imgUrl: '/static/images/characters/eggs/spider-egg.png' },
    { id: 18, name: '덤벨 랙', content: '다양한 무게의 덤벨을 정리한 2단 랙', category: 'MACHINE', cost: 350, imgUrl: '/static/images/items/equipment/dumbbell-rack.png' },
    { id: 19, name: '케틀벨 세트', content: '여러 무게로 구성된 케틀벨 운동 세트', category: 'MACHINE', cost: 300, imgUrl: '/static/images/items/equipment/kettlebell-set.png' },
    { id: 20, name: '조절식 벤치', content: '각도를 조절해 다양한 운동에 사용하는 벤치', category: 'MACHINE', cost: 400, imgUrl: '/static/images/items/equipment/adjustable-bench.png' },
    { id: 21, name: '파워 랙', content: '스쿼트와 바벨 운동을 위한 안전 랙', category: 'MACHINE', cost: 700, imgUrl: '/static/images/items/equipment/power-rack.png' },
    { id: 22, name: '벤치프레스', content: '가슴 운동을 위한 바벨 벤치프레스 세트', category: 'MACHINE', cost: 650, imgUrl: '/static/images/items/equipment/bench-press.png' },
    { id: 23, name: '케이블 머신', content: '다양한 당기기 운동이 가능한 듀얼 케이블 머신', category: 'MACHINE', cost: 850, imgUrl: '/static/images/items/equipment/cable-machine.png' },
    { id: 24, name: '실내 사이클', content: '홈짐에서 유산소 운동을 즐기는 실내 자전거', category: 'MACHINE', cost: 500, imgUrl: '/static/images/items/equipment/indoor-bike.png' },
    { id: 25, name: '트레드밀', content: '걷기와 달리기를 위한 홈짐 트레드밀', category: 'MACHINE', cost: 800, imgUrl: '/static/images/items/equipment/treadmill.png' },
]

export const SHOP_CATEGORIES = [
    { value: 'ALL', label: getItemCategoryLabel('ALL') },
    { value: 'EGG', label: getItemCategoryLabel('EGG') },
    { value: 'MACHINE', label: getItemCategoryLabel('MACHINE') },
    { value: 'WALLPAPER', label: getItemCategoryLabel('WALLPAPER') },
    { value: 'FLOOR', label: getItemCategoryLabel('FLOOR') },
]

export const SHOP_CATEGORY_LABEL = Object.fromEntries(
    SHOP_CATEGORIES.map(({ value, label }) => [value, label]),
)
