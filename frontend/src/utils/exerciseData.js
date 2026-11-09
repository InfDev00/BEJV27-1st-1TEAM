import csvText from '../data/exercises.csv?raw'

// CSV 파서: 따옴표 안의 쉼표와 줄바꿈, "" 이스케이프를 처리합니다.
function parseCsv(text) {
  const rows = []
  let row = []
  let cell = ''
  let quoted = false

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]
    const next = text[i + 1]

    if (char === '"' && quoted && next === '"') {
      cell += '"'
      i += 1
    } else if (char === '"') {
      quoted = !quoted
    } else if (char === ',' && !quoted) {
      row.push(cell)
      cell = ''
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') i += 1
      row.push(cell)
      if (row.some((value) => value.trim() !== '')) rows.push(row)
      row = []
      cell = ''
    } else {
      cell += char
    }
  }

  if (cell.length || row.length) {
    row.push(cell)
    if (row.some((value) => value.trim() !== '')) rows.push(row)
  }

  if (!rows.length) return []
  const headers = rows[0].map((header) => header.trim().replace(/^\uFEFF/, ''))

  return rows.slice(1).map((values) => {
    const item = {}
    headers.forEach((header, index) => {
      if (header) item[header] = (values[index] ?? '').trim()
    })
    return item
  })
}

// CSV의 image 값은 public/images/exercises 폴더 안의 파일명으로 연결합니다.
export const EXERCISES = parseCsv(csvText)
  .filter((item) => item.id && item.name && item.bodyPart)
  .map((item) => ({
    id: Number(item.id),
    name: item.name,
    description: item.description ?? '',
    bodyPart: item.bodyPart,
    image: item.image ? `/images/${item.image}` : '',
  }))

export function getExercisesByBodyParts(bodyParts = []) {
  const selectedParts = new Set(bodyParts)
  return EXERCISES.filter((exercise) => selectedParts.has(exercise.bodyPart))
}
