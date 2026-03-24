/**
 * AssigneeDashboard Component
 * 
 * Displays all issues assigned to the current user in a Kanban board layout.
 * Assignees can search, filter, and update the status of their assigned issues
 * across multiple project columns.
 */

import React, { useEffect, useMemo, useState } from "react";
import { getIssuesByAssignee } from "../../services/issueService";
import TopNav from "../components/TopNav";
import Sidebar from "../components/Sidebar";
import IssueColumn from "../components/IssueColumn";

function AssigneeDashboard() {

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const [issues, setIssues] = useState([]);
  const [searchText, setSearchText] = useState("");

  // Fetch issues
  useEffect(() => {
    const fetchIssues = async () => {
      if (!user?.userId) return;

      try {
        const response = await getIssuesByAssignee(user.userId);
        setIssues(response || []);
      } catch (error) {
        console.error("Error loading assignee issues", error);
      }
    };

    fetchIssues();
  }, [user?.userId]);

  // Filter issues by search text on summary or description
  const filteredIssues = useMemo(() => {
    if (!searchText.trim()) return issues;

    const searchLower = searchText.toLowerCase();

    return issues.filter((issue) =>
      `${issue.summary || ""} ${issue.description || ""}`
        .toLowerCase()
        .includes(searchLower)
    );
  }, [issues, searchText]);

  const enrichedFilteredIssues = useMemo(() => {
    const assigneeName = user?.name || "Unassigned";
    const assigneeImage = user?.profile || null;

    return filteredIssues.map((issue) => ({
      ...issue,
      assigneeName,
      assigneeImage,
    }));
  }, [filteredIssues, user?.name, user?.profile]);

  // 🔹 Group by status
  const issuesByStatus = useMemo(() => {
    const groups = {
      TO_DO: [],
      DEVELOPMENT: [],
      TESTING: [],
      COMPLETED: [],
    };

    enrichedFilteredIssues.forEach((issue) => {
      const key = issue.status || "TO_DO";
      groups[key].push(issue);
    });

    return groups;
  }, [enrichedFilteredIssues]);

  return (
    <div className="d-flex vh-100 overflow-hidden">
      <Sidebar user={user} issuesAssigned={issues.length} />

      <div className="flex-grow-1 d-flex flex-column overflow-hidden">
        <TopNav
          title="Issue Tracking System"
          searchValue={searchText}
          onSearchChange={setSearchText}
        />

        <div className="flex-grow-1 overflow-auto p-3 bg-light">
          <div className="row g-3">
            <IssueColumn columnStatus="TO_DO" issues={issuesByStatus.TO_DO} />
            <IssueColumn columnStatus="DEVELOPMENT" issues={issuesByStatus.DEVELOPMENT} />
            <IssueColumn columnStatus="TESTING" issues={issuesByStatus.TESTING} />
            <IssueColumn columnStatus="COMPLETED" issues={issuesByStatus.COMPLETED} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AssigneeDashboard;