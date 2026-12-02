import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Badge,
  Button,
  Card,
  FluentProvider,
  Link,
  Tab,
  TabList,
  Text,
  webDarkTheme,
  webLightTheme,
} from "@fluentui/react-components";
import "./styles.css";

const { agents, extensions, declarativeAgent, salesLearnUrl } =
  window.referenceData;

const copilotSections = [
  {
    title: "Built-in agents are Copilot Studio agents",
    items: [
      "Each Sales agent can use several Copilot Studio agents, for example a summary synthesizer or custom research agent, and “Copilot in D365 Sales” for chat",
      "Copilot Studio creates an Entra app registration per agent: 30 orgs with 5 agents each means 150 registrations",
    ],
  },
  {
    title: "Knowledge and tools",
    items: [
      "Knowledge: public URL, SharePoint, Azure Data Lake, Dataverse tables",
      "Tools: MCP servers and connectors to non-Microsoft sources, including partner MCP servers",
      "Copilot in Dynamics 365 Sales: topics, glossary and synonyms; Copilot Studio Author role required",
    ],
  },
  {
    title: "Dynamics 365 Sales MCP server",
    items: [
      "Exposes tools from the Sales Qualification Agent, Sales Opportunity Agent and Copilot in Dynamics 365 Sales (for example get_lead_research, draft_outreach_email, get_opportunity_top_risks, get_sales_record_summary)",
      "Also supports CRUD operations on Dataverse records through the Dataverse MCP server tools",
      "Each tool consumes Copilot Studio credits by agent feature; Learn says credits aren’t charged for specific Dynamics 365 Sales licenses, so check the licensing guide",
      "Sales MCP tools can also be reached through Work IQ (preview)",
    ],
  },
  {
    title: "Dataverse MCP server (CRUD for agents)",
    items: [
      "URL format: https://&lt;org&gt;.crm.dynamics.com/api/mcp; enable per environment and allow only approved clients",
      "Tools: create_record, update_record, delete_record (explicit approval), read_query, search_data, search, describe, create_table, update_table, delete_table, skill and file upload/download tools",
      "Clients: Copilot Studio, GitHub Copilot in VS Code and CLI, Claude Desktop and Claude Code",
      "Billing: since 15 December 2025, tools are charged when accessed by agents created outside Copilot Studio, unless you hold Dynamics 365 Premium licenses (such as Sales Premium) or a Microsoft 365 Copilot USL",
    ],
  },
  {
    title: "Prerequisites and limits",
    items: [
      "Copilot Studio capacity and credits apply; custom topics consume credits",
      "Knowledge sources aren’t supported for Copilot in Dynamics 365 Sales; image and video messages unsupported",
      "Publishing a Copilot Studio agent into Microsoft 365 Copilot: Refer to Microsoft documentation",
    ],
  },
];

const copilotLinks = [
  ["Sales MCP server overview", "model-context-protocol-sales-overview"],
  ["Connect to the Sales MCP server", "connect-agents-to-model-context-protocol"],
  ["Dataverse MCP server", "https://learn.microsoft.com/power-apps/maker/data-platform/data-platform-mcp"],
  ["Custom research insights", "define-custom-research-topics"],
  ["Copilot Studio agents and app registrations", "ai-agents-apps"],
  ["Customize Copilot chat", "extend-copilot-chat"],
];

const tabRoutes = {
  overview: "#/overview",
  sales: "#/agent/sam",
  copilot: "#/copilot-studio",
};

function routeFromHash() {
  return window.location.hash.replace(/^#\/?/, "").split("/");
}

function text(value) {
  return String(value)
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
}

function BulletList({ items }) {
  const listItems = Array.isArray(items) ? items : [items];
  return (
    <ul className="content-list">
      {listItems.map((item, index) => (
        <li key={`${index}-${item}`}>{text(item)}</li>
      ))}
    </ul>
  );
}

function Section({ title, children }) {
  return (
    <Card className="content-section">
      <Text as="h2" size={500} weight="semibold" className="section-title">
        {title}
      </Text>
      {children}
    </Card>
  );
}

function StatusBadge({ status }) {
  const color =
    status === "GA"
      ? "success"
      : status === "Preview"
        ? "warning"
        : status === "Retired"
          ? "danger"
          : "subtle";

  return (
    <Badge appearance="tint" color={color}>
      {status === "Verify" ? "Verify status" : status}
    </Badge>
  );
}

function LearnLinks({ links, prefix = "" }) {
  return (
    <ul className="content-list link-list">
      {links.map(([label, url]) => (
        <li key={label}>
          <Link
            href={url.startsWith("http") ? url : `${prefix}${url}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ExtensionDetails({ agent }) {
  const agentExtensions = extensions[agent.id];
  if (!agentExtensions) return <BulletList items={agent.ext} />;

  return (
    <>
      {agent.id === "sam" && (
        <>
          <Text weight="semibold">Options</Text>
          <BulletList items={agent.ext} />
        </>
      )}
      {agentExtensions.map((extension) => (
        <article className="extension" key={extension.t}>
          <Text as="h3" size={400} weight="semibold">
            <Link
              href={extension.u}
              target="_blank"
              rel="noopener noreferrer"
            >
              {extension.t} ↗
            </Link>
          </Text>
          <Text as="p" className="muted extension-description">
            {text(extension.w)}
          </Text>
          <Text weight="semibold">Tools required</Text>
          <BulletList items={extension.tl} />
          <Text weight="semibold">Prerequisites</Text>
          <BulletList items={extension.pr} />
          <Text weight="semibold">Steps</Text>
          <ol className="content-list">
            {extension.st.map((step, index) => (
              <li key={`${index}-${step}`}>{text(step)}</li>
            ))}
          </ol>
        </article>
      ))}
      {agent.id === "sam" && <DeclarativeAgent />}
    </>
  );
}

function DeclarativeAgent() {
  return (
    <article className="extension">
      <Text as="h3" size={400} weight="semibold">
        <Link
          href={declarativeAgent.u}
          target="_blank"
          rel="noopener noreferrer"
        >
          {declarativeAgent.t} ↗
        </Link>
      </Text>
      <Text as="p" className="muted extension-description">
        {text(declarativeAgent.w)}
      </Text>
      <Text weight="semibold">Prerequisites</Text>
      <BulletList items={declarativeAgent.pre} />
      <Text weight="semibold">Steps</Text>
      <ol className="content-list">
        {declarativeAgent.steps.map(([title, description, code], index) => (
          <li key={`${index}-${title}`}>
            <strong>{title}.</strong> {text(description)}
            {code && <pre><code>{text(code)}</code></pre>}
          </li>
        ))}
      </ol>
      <Text weight="semibold">Other ways to build one</Text>
      <BulletList items={declarativeAgent.alt} />
    </article>
  );
}

function AgentOverview({ onOpenAgent }) {
  return (
    <>
      <Text as="h1" size={800} weight="semibold">
        AI in Dynamics 365 Sales
      </Text>
      <Text as="p" className="muted intro">
        Out-of-the-box agents, what they can do with your data, and how to
        extend them. Select an agent for details. “Verify status” means GA or
        preview couldn’t be confirmed.
      </Text>
      <div className="agent-grid">
        {agents.map((agent) => (
          <Card
            className="agent-card"
            key={agent.id}
            onClick={() => onOpenAgent(agent.id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onOpenAgent(agent.id);
              }
            }}
            role="button"
            tabIndex={0}
          >
            <StatusBadge status={agent.s} />
            <Text as="h2" size={500} weight="semibold" className="agent-name">
              {agent.n}
            </Text>
            <Text as="p" className="muted agent-summary">
              {text(agent.p)}
            </Text>
          </Card>
        ))}
      </div>
    </>
  );
}

function AgentPage({ agent, onBack }) {
  return (
    <>
      <Button appearance="subtle" className="back-button" onClick={onBack}>
        ← Back to overview
      </Button>
      <div className="page-title">
        <Text as="h1" size={800} weight="semibold">
          {agent.n}
        </Text>
        <StatusBadge status={agent.s} />
      </div>
      <Text as="p" className="agent-description">
        {text(agent.what)}
      </Text>
      <div className="section-grid">
        <Section title="Out-of-the-box capabilities">
          <BulletList items={agent.cap} />
        </Section>
        <Section title="Dataverse CRUD">
          <BulletList items={agent.crud} />
        </Section>
        <Section title="Prerequisites">
          <BulletList items={agent.pre} />
        </Section>
        <Section title="Limitations">
          <BulletList items={agent.lim} />
        </Section>
        <Section title="How to extend">
          <ExtensionDetails agent={agent} />
        </Section>
        <Section title="Microsoft Learn">
          <LearnLinks links={agent.lk} prefix="https://learn.microsoft.com/dynamics365/sales/" />
        </Section>
      </div>
    </>
  );
}

function CopilotStudioPage({ onBack }) {
  return (
    <>
      <Button appearance="subtle" className="back-button" onClick={onBack}>
        ← Back to overview
      </Button>
      <Text as="h1" size={800} weight="semibold">
        Copilot Studio agents and MCP
      </Text>
      <Text as="p" className="agent-description">
        Dynamics 365 Sales agents such as the Sales Qualification and Sales
        Opportunity Agents are built on Copilot Studio, so knowledge and MCP
        tools plug in natively. You can also build custom sales agents there.
      </Text>
      <div className="section-grid">
        {copilotSections.map((section) => (
          <Section key={section.title} title={section.title}>
            <BulletList items={section.items} />
          </Section>
        ))}
        <Section title="Microsoft Learn">
          <LearnLinks
            links={copilotLinks}
            prefix="https://learn.microsoft.com/dynamics365/sales/"
          />
        </Section>
      </div>
    </>
  );
}

function App() {
  const [route, setRoute] = useState(routeFromHash);
  const [darkMode, setDarkMode] = useState(
    window.matchMedia("(prefers-color-scheme: dark)").matches,
  );

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(routeFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const isCopilotPage = route[0] === "copilot-studio";
  const selectedTab =
    isCopilotPage ? "copilot" : route[0] === "agent" && route[1] === "sam" ? "sales" : "overview";
  const agent = route[0] === "agent" ? agents.find((item) => item.id === route[1]) : null;

  function navigateToAgent(id) {
    window.location.hash = `#/agent/${id}`;
  }

  return (
    <FluentProvider theme={darkMode ? webDarkTheme : webLightTheme}>
      <div className="app-shell">
        <header className="top-bar">
          <Text weight="semibold" className="brand">
            D365 AI Agents Reference
          </Text>
          <TabList
            selectedValue={selectedTab}
            onTabSelect={(_, data) => {
              window.location.hash = tabRoutes[data.value];
            }}
            aria-label="Main navigation"
          >
            <Tab value="overview">Overview</Tab>
            <Tab value="sales">Sales agent</Tab>
            <Tab value="copilot">Copilot Studio</Tab>
          </TabList>
          <Button
            appearance="subtle"
            aria-label={darkMode ? "Switch to light theme" : "Switch to dark theme"}
            title={darkMode ? "Switch to light theme" : "Switch to dark theme"}
            onClick={() => setDarkMode((current) => !current)}
          >
            ◐
          </Button>
        </header>
        <main className="page-content">
          {isCopilotPage ? (
            <CopilotStudioPage onBack={() => (window.location.hash = "#/overview")} />
          ) : agent ? (
            <AgentPage agent={agent} onBack={() => (window.location.hash = "#/overview")} />
          ) : (
            <AgentOverview onOpenAgent={navigateToAgent} />
          )}
        </main>
        <footer className="page-footer">
          Last verified: 28 November 2026 against Microsoft Learn and Microsoft
          blogs; the Sales agent page was re-checked against Microsoft Learn on
          29 November 2026. Status, naming and licensing change often; check{" "}
          <Link href={salesLearnUrl} target="_blank" rel="noopener noreferrer">
            Microsoft Learn
          </Link>{" "}
          for the latest.
        </footer>
      </div>
    </FluentProvider>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
