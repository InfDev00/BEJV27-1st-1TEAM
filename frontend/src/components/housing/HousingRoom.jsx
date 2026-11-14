import { useEffect, useMemo, useRef, useState } from 'react'
import { Ellipse, Image as KonvaImage, Layer, Line, Rect, Stage } from 'react-konva'
import useImage from 'use-image'
import styles from './HousingRoom.module.css'

const ROOM_RATIO = 2 / 1 // HousingRoom.module.css 의 aspect-ratio 와 같은 값으로 맞출 것

// 실제 사람과 운동기구의 상대적인 높이를 기준으로 한 화면 높이 비율
const MACHINE_HEIGHTS = {
  'power-rack': 0.62,
  'cable-machine': 0.6,
  treadmill: 0.42,
  'bench-press': 0.34,
  'adjustable-bench': 0.27,
  'indoor-bike': 0.38,
  'dumbbell-rack': 0.33,
  'kettlebell-set': 0.2,
}

const getAssetKey = (item) => {
  const fileName = item?.imgUrl?.split('/').pop() ?? ''
  return fileName.replace(/\.[^.]+$/, '')
}

const getCoverCrop = (image, width, height) => {
  if (!image) return undefined

  const imageRatio = image.width / image.height
  const targetRatio = width / height

  if (imageRatio > targetRatio) {
    const cropWidth = image.height * targetRatio
    return { x: (image.width - cropWidth) / 2, y: 0, width: cropWidth, height: image.height }
  }

  const cropHeight = image.width / targetRatio
  return { x: 0, y: (image.height - cropHeight) / 2, width: image.width, height: cropHeight }
}

function RoomSurface({ wallpaper, floor, width, height }) {
  const [wallImage] = useImage(wallpaper?.imgUrl ?? '', 'anonymous')
  const [floorImage] = useImage(floor?.imgUrl ?? '', 'anonymous')
  const wallHeight = height * 0.62
  const vanishingX = width * 0.5

  return (
    <>
      <Rect width={width} height={height} fill="#151a15" />
      {wallImage ? (
        <KonvaImage
          image={wallImage}
          width={width}
          height={wallHeight}
          crop={getCoverCrop(wallImage, width, wallHeight)}
        />
      ) : (
        <Rect width={width} height={wallHeight} fill="#d8d7cf" />
      )}

      <Line
        points={[0, wallHeight, width, wallHeight, width, height, 0, height]}
        closed
        fill={floorImage ? undefined : '#4a4c49'}
        fillPatternImage={floorImage}
        fillPatternScaleX={0.28}
        fillPatternScaleY={0.18}
      />
      <Rect
        y={wallHeight}
        width={width}
        height={height - wallHeight}
        fill="rgba(14, 18, 14, 0.18)"
        listening={false}
      />
      {[0, 0.2, 0.4, 0.6, 0.8, 1].map((ratio) => (
        <Line
          key={ratio}
          points={[vanishingX, wallHeight, width * ratio, height]}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={1}
          listening={false}
        />
      ))}
      {[0.72, 0.84, 0.94].map((ratio) => (
        <Line
          key={ratio}
          points={[0, height * ratio, width, height * ratio]}
          stroke="rgba(0,0,0,0.18)"
          strokeWidth={1}
          listening={false}
        />
      ))}
      <Rect
        y={wallHeight - 5}
        width={width}
        height={10}
        fill="#202620"
        shadowColor="black"
        shadowBlur={8}
        shadowOffsetY={4}
        opacity={0.86}
      />
      <Rect
        width={width}
        height={height}
        fillLinearGradientStartPoint={{ x: 0, y: 0 }}
        fillLinearGradientEndPoint={{ x: width, y: height }}
        fillLinearGradientColorStops={[0, 'rgba(255,255,255,0.13)', 0.55, 'rgba(255,255,255,0)', 1, 'rgba(0,0,0,0.2)']}
        listening={false}
      />
    </>
  )
}

const getOpaqueBounds = (image) => {
  if (!image || typeof document === 'undefined') return undefined

  try {
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d', { willReadFrequently: true })
    context.drawImage(image, 0, 0)
    const pixels = context.getImageData(0, 0, image.width, image.height).data
    let left = image.width
    let right = 0
    let top = image.height
    let bottom = 0

    for (let y = 0; y < image.height; y += 1) {
      for (let x = 0; x < image.width; x += 1) {
        if (pixels[(y * image.width + x) * 4 + 3] > 12) {
          left = Math.min(left, x)
          right = Math.max(right, x)
          top = Math.min(top, y)
          bottom = Math.max(bottom, y)
        }
      }
    }

    if (right <= left || bottom <= top) return undefined
    return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 }
  } catch {
    return undefined
  }
}

function PlacedItem({ item, x, floorY, height, shadow = true }) {
  const [image] = useImage(item.imgUrl ?? '', 'anonymous')
  const opaqueBounds = useMemo(() => getOpaqueBounds(image), [image])
  if (!image) return null

  const sourceWidth = opaqueBounds?.width ?? image.width
  const sourceHeight = opaqueBounds?.height ?? image.height
  const width = height * (sourceWidth / sourceHeight)

  return (
    <>
      {shadow && (
        <Ellipse
          x={x}
          y={floorY + 3}
          radiusX={width * 0.38}
          radiusY={Math.max(4, width * 0.07)}
          fill="rgba(0,0,0,0.3)"
          shadowColor="black"
          shadowBlur={8}
          opacity={0.75}
          listening={false}
        />
      )}
      <KonvaImage
        image={image}
        x={x - width / 2}
        y={floorY - height}
        width={width}
        height={height}
        crop={opaqueBounds}
        listening={false}
      />
    </>
  )
}

export default function HousingRoom({ items = [], size = 'lg', className = '' }) {
  const roomRef = useRef(null)
  const [roomSize, setRoomSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const element = roomRef.current
    if (!element) return undefined

    const updateSize = () => {
      const width = element.clientWidth
      setRoomSize({ width, height: width / ROOM_RATIO })
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const wallpaper = items.find((item) => item.category === 'WALLPAPER')
  const floor = items.find((item) => item.category === 'FLOOR')
  const machines = items.filter((item) => item.category === 'MACHINE').slice(0, 4)
  const character = items.find((item) => ['EGG', 'ADULT'].includes(item.category))

  const machinePlacements = useMemo(() => {
    const slotsByCount = {
      1: [0.72],
      2: [0.55, 0.8],
      3: [0.4, 0.64, 0.84],
      4: [0.22, 0.44, 0.67, 0.86],
    }
    const slots = slotsByCount[machines.length] ?? [0.72]
    return machines.map((machine, index) => ({
      item: machine,
      xRatio: slots[index] ?? 0.5,
      heightRatio: MACHINE_HEIGHTS[getAssetKey(machine)] ?? 0.42,
    }))
  }, [machines])

  const { width, height } = roomSize
  const machineFloorY = height * 0.94
  const characterHeight = height * (character?.category === 'ADULT' ? 0.5 : 0.24)
  const characterXRatio = machinePlacements.length
    ? 1 - machinePlacements[0].xRatio
    : 0.28

  return (
    <div ref={roomRef} data-size={size} className={`${styles.room} ${className}`}>
      {width > 0 && (
        <Stage width={width} height={height} className={styles.stage}>
          <Layer imageSmoothingEnabled={false}>
            <RoomSurface wallpaper={wallpaper} floor={floor} width={width} height={height} />
            {machinePlacements.map(({ item, xRatio, heightRatio }) => (
              <PlacedItem
                key={item.id}
                item={item}
                x={width * xRatio}
                floorY={machineFloorY}
                height={height * heightRatio}
                shadow={false}
              />
            ))}
            {character && (
              <PlacedItem
                item={character}
                x={width * characterXRatio}
                floorY={height * 0.965}
                height={characterHeight}
              />
            )}
          </Layer>
        </Stage>
      )}

      <span className={styles.srOnly}>
        배치된 아이템: {items.map((item) => item.name).join(', ') || '없음'}
      </span>
    </div>
  )
}
