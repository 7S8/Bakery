import type { Dispatch } from 'react'
import type { DesignAction } from '../../state/designReducer'
import type { CakeDesign } from '../../types'

export interface StepProps {
  design: CakeDesign
  dispatch: Dispatch<DesignAction>
}
