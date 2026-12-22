import React from "react";

export default function NewsMentions() {
	return (
		<div className="mx-auto mt-8">
			<div className="mission-container">
				<div className="mission-description">
					<div className="text-base mb-3 font-semibold">No press coverage yet</div>
					<p className="text-sm mb-3">
						There are no news mentions of Khalid Naami or KRONVEX to list at the moment. This page will be
						updated when independent coverage is published.
					</p>
					<p className="text-sm">
						For press inquiries, write to{" "}
						<a href="mailto:research@kronvex.org">research@kronvex.org</a> or visit{" "}
						<a href="https://kronvex.org" target="_blank" rel="noopener noreferrer">
							kronvex.org
						</a>
						.
					</p>
				</div>
			</div>
		</div>
	);
}
