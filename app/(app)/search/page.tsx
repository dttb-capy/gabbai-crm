"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface SearchResults {
  families: any[];
  members: any[];
  totalResults: number;
}

export default function SearchPage() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResults | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (initialQuery) {
      performSearch(initialQuery);
    }
  }, [initialQuery]);

  const performSearch = async (searchQuery: string) => {
    if (searchQuery.length < 2) {
      setResults(null);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
      if (!response.ok) {
        throw new Error("Search failed");
      }
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error("Error searching:", error);
      alert("Search failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
    // Update URL without reload
    const url = new URL(window.location.href);
    url.searchParams.set("q", query);
    window.history.pushState({}, "", url);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Search</h1>
        
        <form onSubmit={handleSearch} className="flex gap-2">
          <Input
            type="search"
            placeholder="Search families, members, emails, phones..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1"
            autoFocus
          />
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Searching..." : "Search"}
          </Button>
        </form>
        
        {query.length > 0 && query.length < 2 && (
          <p className="text-sm text-muted-foreground mt-2">
            Please enter at least 2 characters to search
          </p>
        )}
      </div>

      {results && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-muted-foreground">
            <span>Found {results.totalResults} result(s)</span>
            {results.totalResults > 0 && (
              <>
                <Badge variant="secondary">{results.families.length} families</Badge>
                <Badge variant="secondary">{results.members.length} members</Badge>
              </>
            )}
          </div>

          {results.families.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Families</CardTitle>
                <CardDescription>Matching family records</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {results.families.map((family) => (
                    <div key={family.id} className="border-b pb-3 last:border-0">
                      <Link
                        href={`/families/${family.id}`}
                        className="text-lg font-medium text-primary hover:underline"
                      >
                        {family.familyName}
                      </Link>
                      <div className="text-sm text-muted-foreground mt-1">
                        {family.addressLine1 && (
                          <div>
                            {family.addressLine1}
                            {family.city && `, ${family.city}`}
                            {family.state && `, ${family.state}`}
                          </div>
                        )}
                        {family.email && <div>Email: {family.email}</div>}
                        {family.homePhone && <div>Phone: {family.homePhone}</div>}
                      </div>
                      <Badge variant="outline" className="mt-2 capitalize">
                        {family.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {results.members.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Members</CardTitle>
                <CardDescription>Matching member records</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {results.members.map(({ member, familyName, familyId }) => (
                    <div key={member.id} className="border-b pb-3 last:border-0">
                      <Link
                        href={`/members/${member.id}`}
                        className="text-lg font-medium text-primary hover:underline"
                      >
                        {member.firstName} {member.lastName}
                      </Link>
                      {member.hebrewFirstName && (
                        <div className="text-sm text-muted-foreground">
                          Hebrew: {member.hebrewFirstName} {member.hebrewLastName}
                        </div>
                      )}
                      <div className="text-sm text-muted-foreground mt-1">
                        {familyName && (
                          <div>
                            Family:{" "}
                            <Link
                              href={`/families/${familyId}`}
                              className="text-primary hover:underline"
                            >
                              {familyName}
                            </Link>
                          </div>
                        )}
                        {member.email && <div>Email: {member.email}</div>}
                        {member.mobilePhone && <div>Mobile: {member.mobilePhone}</div>}
                        {member.birthDate && (
                          <div>
                            Birthday: {new Date(member.birthDate).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="outline" className="capitalize">
                          {member.memberType}
                        </Badge>
                        {member.relationshipToHead && (
                          <Badge variant="outline" className="capitalize">
                            {member.relationshipToHead}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {results.totalResults === 0 && (
            <Card>
              <CardContent className="py-8">
                <p className="text-center text-muted-foreground">
                  No results found for "{query}"
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}