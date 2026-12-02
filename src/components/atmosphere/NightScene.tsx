import AmbientCanvas from './AmbientCanvas'
import Fog from './Fog'
import { DeadTree, IronFence } from './Silhouettes'
import './atmosphere.css'

interface Props {
  /** Play the sequenced entrance (fog, then moon, then silhouettes). */
  enter?: boolean
  fireflies?: boolean
}

/** Full-screen night backdrop used on the landing screen and status views. */
export default function NightScene({ enter = false, fireflies = true }: Props) {
  return (
    <div className={`night ${enter ? 'night--enter' : ''}`} aria-hidden="true">
      <div className="night__sky" />
      <AmbientCanvas stars motes={fireflies} />
      <div className="night__moon">
        <div className="night__moon-disc" />
      </div>
      <DeadTree className="night__tree" />
      <div className="night__ground" />
      <div className="night__fence">
        <IronFence />
      </div>
      <Fog enter={enter} />
    </div>
  )
}
