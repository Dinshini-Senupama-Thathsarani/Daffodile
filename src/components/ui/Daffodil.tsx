import React from 'react'
import Svg, { Circle, Ellipse } from 'react-native-svg'

interface Props {
  size?: number
  petal?: string
  cup?: string
}

/** A small hand-built daffodil: six petals around a trumpet. */
export function Daffodil({ size = 96, petal = '#F8DC7E', cup = '#F2A650' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <Ellipse key={angle} cx={50} cy={27} rx={12} ry={23} fill={petal} transform={`rotate(${angle} 50 50)`} />
      ))}
      <Circle cx={50} cy={50} r={15} fill={cup} />
      <Circle cx={50} cy={50} r={8.5} fill="#F7BE5C" />
    </Svg>
  )
}
