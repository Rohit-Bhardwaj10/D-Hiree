import { useEffect, useState } from "react";
import { State } from "country-state-city";
import { BarLoader } from "react-spinners";
import useFetch from "@/hooks/use-fetch";
import { useWeb3 } from "@/contexts/Web3Context";

import JobCard from "@/components/job-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { getCompanies } from "@/api/apiCompanies";
import { getJobs } from "@/api/apiJobs";

const JobListing = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");
  const [company_id, setCompany_id] = useState("");

  const { isConnected, isLoading: web3Loading } = useWeb3();

  const {
    loading: loadingCompanies,
    data: companies,
    fn: fnCompanies,
  } = useFetch(getCompanies);

  const {
    loading: loadingJobs,
    data: jobs,
    error: jobsError,
    fn: fnJobs,
  } = useFetch(getJobs, {
    location,
    company_id,
    searchQuery,
  });
  
  useEffect(() => {
    if (!web3Loading) {
      fnCompanies();
      fnJobs();
    }
  }, [web3Loading]);

  useEffect(() => {
    if (!web3Loading && (location || company_id || searchQuery)) {
      fnJobs();
    }
  }, [location, company_id, searchQuery]);

  const handleSearch = (e) => {
    e.preventDefault();
    let formData = new FormData(e.target);
    const query = formData.get("search-query");
    if (query) setSearchQuery(query);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setCompany_id("");
    setLocation("");
  };

  if (web3Loading) {
    return <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />;
  }

  return (
    <div className="">
      <h1 className="gradient-title font-extrabold text-6xl sm:text-7xl text-center pb-8">
        Software Developer Jobs
      </h1>
      <form
        onSubmit={handleSearch}
        className="h-14 flex flex-row w-full gap-2 items-center mb-3"
      >
        <Input
          type="text"
          placeholder="Search Jobs by Title..."
          name="search-query"
          className="h-full flex-1 px-4 text-md"
        />
        <Button type="submit" className="h-full sm:w-28" variant="blue">
          Search
        </Button>
      </form>

      <div className="flex flex-col sm:flex-row gap-2">
        <Select value={location} onValueChange={(value) => setLocation(value)}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Location" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="Remote">Remote</SelectItem>
              <SelectItem value="New York, USA">New York, USA</SelectItem>
              <SelectItem value="San Francisco, USA">San Francisco, USA</SelectItem>
              <SelectItem value="London, UK">London, UK</SelectItem>
              <SelectItem value="Berlin, Germany">Berlin, Germany</SelectItem>
              <SelectItem value="Singapore">Singapore</SelectItem>
              <SelectItem value="Dubai, UAE">Dubai, UAE</SelectItem>
              <SelectItem value="Toronto, Canada">Toronto, Canada</SelectItem>
              <SelectItem value="Austin, USA">Austin, USA</SelectItem>
              {State.getStatesOfCountry("IN").map(({ name }) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select
          value={company_id}
          onValueChange={(value) => setCompany_id(value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Filter by Company" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {companies?.map(({ name, id }) => (
                <SelectItem key={id} value={String(id)}>
                  {name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Button
          className="sm:w-1/2"
          variant="destructive"
          onClick={clearFilters}
        >
          Clear Filters
        </Button>
      </div>

      {(loadingJobs || loadingCompanies) && (
        <BarLoader className="mt-4" width={"100%"} color="#36d7b7" />
      )}

      {jobsError && (
        <div className="mt-8 text-center py-10 text-red-500">
          <p className="text-xl">Error loading jobs</p>
          <p className="text-sm mt-2">{jobsError.message}</p>
          <p className="text-sm mt-2 text-muted-foreground">
            Make sure MetaMask is connected and Hardhat node is running.
          </p>
        </div>
      )}

      {loadingJobs === false && !jobsError && (
        <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs?.length ? (
            jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                savedInit={job?.saved?.length > 0}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-10">
              <p className="text-xl text-muted-foreground">No Jobs Found 😢</p>
              <p className="text-sm text-muted-foreground mt-2">
                {isConnected 
                  ? "No jobs have been posted yet. Be the first to post a job!"
                  : "Connect your MetaMask wallet and make sure the blockchain is running."
                }
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default JobListing;