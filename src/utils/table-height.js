export function tHeight(rem, px) {
	const heightRem = typeof rem === 'number' || rem === 0 ? `${rem}rem` : '2rem';
	const heightPx = typeof px === 'number' || px === 0 ? `${px}px` : '20px';
	return `calc(100vh - (10.25rem + ${heightRem} + ${heightPx}))`;
}
