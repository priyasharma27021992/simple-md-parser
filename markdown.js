/* Steps:
    1. Lexer: tokenize
    2. Parser: Makes AST
    3. Render: gives html
*/

//tokenzing the markdown text
function tokenize(text) {
	const tokens = [];
	const lines = text.split('\n');
	for (const line of lines) {
		if (/^#{1,6}\s/.test(line)) {
			const depth = line.match(/^#+/)[0].length;
			const value = line.replace(/^#+\s/, '');
			tokens.push({ type: 'heading', depth, value });
		} else if (line.trim() === '') {
			continue;
		} else {
			tokens.push({ type: 'paragraph', value: line });
		}
	}
	return tokens;
}

function tokenizeParagraph(paragraphText) {
	const tokens = [];
	const boldRegex = /\*\*(.*?)\*\*/g;
	let lastIndex = 0;

	for (const match of paragraphText.matchAll(boldRegex)) {
		const [fullMatch, content] = match;
		const index = match.index;

		if (index > lastIndex) {
			tokens.push({
				type: 'text',
				value: paragraphText.slice(lastIndex, index),
			});
		}

		tokens.push({ type: 'bold', value: content });

		lastIndex = index + fullMatch.length;
	}
	return tokens;
}

//building the Abstract Syntax tree
function parser(tokens) {
	const ast = { type: 'root', children: [] };

	for (const token of tokens) {
		if (token.type === 'heading') {
			ast.children.push({
				type: 'heading',
				depth: token.depth,
				children: [
					{
						type: 'text',
						value: token.value,
					},
				],
			});
		} else if (token.type === 'paragraph') {
			ast.children.push({
				type: 'paragraph',
				children: [...tokenizeParagraph(token.value)],
			});
		}
	}
	return ast;
}

function render(node) {
	switch (node.type) {
		case 'root':
			return node.children.map(render).join('');
		case 'heading':
			return `<h${node.depth}>${node.children.map(render).join('')}</h${
				node.depth
			}>`;
		case 'paragraph':
			return `<p>${node.children.map(render).join('')}</p>`;
		case 'text':
			return node.value;
		case 'bold':
			return `<strong>${node.value}</strong>`;
		default:
			return '';
	}
}

const tokens = tokenize('### Hello! \n You are **Beautiful**');
console.log('tokens', tokens);

const ast = parser(tokens);
console.log('ast', JSON.stringify(ast, null, 2));

const html = render(ast);
console.log(html);
