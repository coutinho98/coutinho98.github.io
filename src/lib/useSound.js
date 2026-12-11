import { useEffect, useState } from 'react'
import { getSound, subscribeSound, subscribeSteps } from './pentatonic'

export const useSound = () => {
  const [sound, setSound] = useState(getSound)
  useEffect(() => subscribeSound(setSound), [])
  return sound
}

export const useActiveStep = () => {
  const [step, setStep] = useState(-1)
  useEffect(() => subscribeSteps(setStep), [])
  return step
}
