type Props = {
  eyebrow?: string
  title: string
  description?: string
}

export function PageHeading({ title, description }: Props) {
  return (
    <header className="page-heading">
      <h1>{title}</h1>
      {description && <p className="lead">{description}</p>}
    </header>
  )
}
