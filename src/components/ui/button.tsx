import { Button as BaseButton, type ButtonProps } from '@base-ui/react/button'
import { cn } from '../../lib/utils'

type Props = ButtonProps & {
  className?: string
}

export function Button({ className, ...props }: Props) {
  return <BaseButton className={cn('button', className)} {...props} />
}
