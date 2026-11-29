import { Fragment } from 'react'

type Props = {
  eyebrow?: string
  title: string
  description?: string | string[]
}

export function PageHeading({ title, description }: Props) {
  const lines = Array.isArray(description)
    ? description
    : description
      ? [description]
      : []

  return (
    <header className="page-heading">
      <h1>{title}</h1>
      {lines.length > 0 && (
        <p className="lead">
          {lines.map((line, index) => (
            <Fragment key={line}>
              {index > 0 && <br />}
              {line}
            </Fragment>
          ))}
        </p>
      )}
    </header>
  )
}
