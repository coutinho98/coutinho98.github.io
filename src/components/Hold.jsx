import content from '../content'
import { Ghost } from '../lib/swap'

const langs = Object.values(content)

// keeps a block as tall as its longest translation: the other languages sit
// underneath, invisible, in the same grid cell, so switching never moves the page
const Hold = ({ as: Tag = 'div', className, layer, t, children: render }) => {
  const Layer = Tag === 'p' || Tag === 'span' ? 'span' : 'div'
  const layerClass = layer ? `layer ${layer}` : 'layer'
  return (
    <Tag className={className ? `hold ${className}` : 'hold'}>
      <Layer className={layerClass}>{render(t)}</Layer>
      <Ghost value={true}>
        {langs
          .filter((other) => other !== t)
          .map((other) => (
            <Layer key={other.short} className={`${layerClass} ghost`} aria-hidden="true" inert>
              {render(other)}
            </Layer>
          ))}
      </Ghost>
    </Tag>
  )
}

export default Hold
