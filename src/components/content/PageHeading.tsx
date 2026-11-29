import { Fragment, type ReactNode } from 'react'

type Props = {
  title: string
  description?: string | string[]
  leadExtra?: ReactNode
}

export function PageHeading({ title, description, leadExtra }: Props) {
  const lines = Array.isArray(description)
    ? description
    : description
      ? [description]
      : []

  return (
    <header className="page-heading">
      <h1>{title}</h1>
      {lines.length > 0 && (
        <div className={leadExtra ? 'page-lead-row' : undefined}>
          <p className="lead">
            {lines.map((line, index) => (
              <Fragment key={line}>
                {index > 0 && <br />}
                {line}
              </Fragment>
            ))}
          </p>
          {leadExtra}
        </div>
      )}
    </header>
  )
}
