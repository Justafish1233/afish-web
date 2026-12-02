import { Fragment, type ReactNode } from 'react'

type Props = {
  enTitle?: string
  title: string
  description?: string | string[]
  leadExtra?: ReactNode
}

export function PageHeading({ enTitle, title, description, leadExtra }: Props) {
  const lines = Array.isArray(description)
    ? description
    : description
      ? [description]
      : []

  return (
    <header className="page-heading">
      {enTitle ? (
        <h1 className="page-heading-bilingual">
          <span className="page-heading-en">{enTitle}</span>
          <span className="page-heading-zh">{title}</span>
        </h1>
      ) : (
        <h1>{title}</h1>
      )}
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
