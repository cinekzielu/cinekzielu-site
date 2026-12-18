import React from 'react'
import { Aperture, Camera, Focus, Timer } from 'lucide-react'
import '../cameraSettings.css'

const number = n => String(n).replace('.', ',')

export function CameraSettings({ settings, withLink = false }) {
  const { camera, lens, focal, aperture, shutter, iso, comparison } = settings
  return <div className="cz-camera-settings">
    <div className="cz-camera-equipment">
      <Camera size={19} aria-hidden="true" />
      <div><strong>{camera}</strong><span>{lens}</span></div>
    </div>
    <dl>
      <div><dt><Focus aria-hidden="true" size={15} />Ogniskowa</dt><dd>{number(focal)} mm</dd></div>
      <div><dt><Aperture aria-hidden="true" size={15} />Przysłona</dt><dd>f/{number(aperture)}</dd></div>
      <div><dt><Timer aria-hidden="true" size={15} />Czas</dt><dd>{shutter} s</dd></div>
      <div><dt>ISO</dt><dd>{iso}</dd></div>
    </dl>
    {withLink && comparison && <a href={comparison}>Przed i po obróbce ↗</a>}
  </div>
}
