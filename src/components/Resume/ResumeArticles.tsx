import React from "react";
import ArticlesList from "../General/ArticlesList";

const data = [
	{
		title: "Python for Finance: Modern Quant Analysis",
		link: "/blog/python-for-finance-data-analysis-guide",
		conference: "Quantitative Finance & Data Engineering",
	},
	{
		title: "Pandas for Finance: High-Performance Data Engineering",
		link: "/blog/pandas-finance-high-performance-data-engineering",
		conference: "Quantitative Finance & Data Engineering",
	},
	{
		title: "Polars in Fintech: Next-Gen High-Performance DataFrames",
		link: "/blog/polars-fintech-high-performance-data-frames",
		conference: "Quantitative Finance & Data Engineering",
	},
	{
		title: "Streamlit and Python: Quantitative Options Analysis",
		link: "/blog/streamlit-python-quantitative-options-analysis",
		conference: "Quantitative Finance & Options",
	},
	{
		title: "Repo Fails Hit $415B: The Global Collateral Squeeze",
		link: "/blog/repo-fails-spike-global-collateral-squeeze",
		conference: "Global Macroeconomics",
	},
	{
		title: "Bond Yields Rise: Why the Fed Is Making a Mistake",
		link: "/blog/bond-yields-rise-fed-policy-mistake",
		conference: "Global Macroeconomics",
	},
];

export default function ResumeArticles() {
	return <ArticlesList articles={data} />;
}
