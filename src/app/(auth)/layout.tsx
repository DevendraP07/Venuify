export default function AuthLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className="flex min-h-screen items-center justify-center bg-[#f7f8fc] p-4">
			<div className="w-full max-w-md">
				<div className="mb-8 text-center">
					<a className="inline-flex items-center gap-2.5" href="/">
						<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1a2f5e] font-bold text-base text-white">
							V
						</div>
						<span className="font-bold text-[#1a2f5e] text-xl">Venuify</span>
					</a>
				</div>
				{children}
			</div>
		</div>
	);
}
