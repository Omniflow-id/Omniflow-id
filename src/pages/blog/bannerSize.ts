const dimensions = new Map<string, [number, number]>([
	[
		"https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&q=80&w=1200",
		[1200, 801],
	],
	[
		"https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200",
		[1200, 855],
	],
	[
		"https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200",
		[1200, 800],
	],
	[
		"https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1200",
		[1200, 800],
	],
	[
		"https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80&w=1200",
		[1200, 689],
	],
	[
		"https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&q=80&w=1200",
		[1200, 900],
	],
	[
		"https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=1200",
		[1200, 800],
	],
	[
		"https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=1200",
		[1200, 800],
	],
	[
		"https://images.unsplash.com/photo-1611125832047-1d7ad1e8e48f?auto=format&fit=crop&q=80&w=1200",
		[1200, 800],
	],
	[
		"https://images.unsplash.com/photo-1619149769183-01fc5bccc153?auto=format&fit=crop&q=80&w=1200",
		[1200, 800],
	],
	[
		"https://images.unsplash.com/photo-1644079446600-219068676743?auto=format&fit=crop&q=80&w=1200",
		[1200, 800],
	],
	[
		"https://images.unsplash.com/photo-1707902665498-a202981fb5ac?auto=format&fit=crop&q=80&w=1200",
		[1200, 801],
	],
	[
		"https://images.unsplash.com/photo-1712159018726-4564d92f3ec2?auto=format&fit=crop&q=80&w=1200",
		[1200, 800],
	],
	[
		"https://images.unsplash.com/photo-1742203100287-a2bdab844414?auto=format&fit=crop&q=80&w=1200",
		[1200, 800],
	],
	[
		"https://images.unsplash.com/photo-1775163024488-e88e4a71179f?auto=format&fit=crop&q=80&w=1200",
		[1200, 800],
	],
	[
		"https://images.unsplash.com/photo-1787062421104-ef07371ef394?auto=format&fit=crop&q=80&w=1200",
		[1200, 901],
	],
]);

export function bannerSize(src = ""): [number, number] {
	return dimensions.get(src) ?? [1200, 800];
}
