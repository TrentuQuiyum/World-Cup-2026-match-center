function TeamFlag({ team, className = 'team-flag' }) {
  const flag = team?.flag
  const isImage = typeof flag === 'string' && /^https?:\/\//.test(flag)

  if (isImage) {
    return <img className={`${className} flag-image`} src={flag} alt="" />
  }

  return (
    <span className={className} aria-hidden="true">
      {flag || team?.shortName || 'TBD'}
    </span>
  )
}

export default TeamFlag
