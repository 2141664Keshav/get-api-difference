import "./App.css";

import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "./components/ui/button";
import { useEffect, useRef, useState } from "react";

function App() {
  const [execute, setExecute] = useState(false);
  const [executionCount, setExecutionCount] = useState(0);

  // branch names
  const [firstBranchName, setFirstBranchName] = useState("");
  const [secondBranchname, setSecondBranchName] = useState("");

  // input refs
  const firstBranchRef = useRef(null);
  const secondBranchRef = useRef(null);

  // in-memory data
  const [APIsOfFirstBranch, setAPIsOfFirstBranch]: any = useState([]);
  const [APIsOfSecondBranch, setAPIsOfSecondBranch]: any = useState([]);

  // mono-repo server
  const [saveRouteMap, setSaveRouteMap] = useState(false);

  const handleExecute = () => {
    if (!execute && executionCount < 2) {
      if (executionCount === 0) {
        // @ts-ignore
        setFirstBranchName(firstBranchRef.current.value);
      } else if (executionCount === 1) {
        // @ts-ignore
        setSecondBranchName(secondBranchRef.current.value);
      }
      setExecute(true);
      setExecutionCount((executionCount) => executionCount + 1);
    }
  };

  const mapMissingRoutes = () => {
    const keysLengthOfFirstBranch = Object.keys(APIsOfFirstBranch).length;
    const keysLengthOfSecondBranch = Object.keys(APIsOfSecondBranch).length;

    const commonRouteMethods = [];

    if (keysLengthOfFirstBranch > 0 && keysLengthOfSecondBranch > 0) {
      console.log("mapping missing routes : ");

      // comparison begins
      for (const route of Object.keys(APIsOfFirstBranch)) {
        console.log(`Checking route: ${route}`);
        // first level check - same route name
        if (APIsOfSecondBranch.hasOwnProperty(route)) {
          const firstBranchRouteMethods = APIsOfFirstBranch[route];
          const secondBranchRouteMethods = APIsOfSecondBranch[route];

          // second level-check HTTP request method - GET, PUT, POST, PATCH, DELETE etc.
          for (const method of Object.keys(firstBranchRouteMethods)) {
            if (secondBranchRouteMethods.hasOwnProperty(method)) {
              // methods also match - save common route and method from both branches
              commonRouteMethods.push({ route, method });
            }
          }
        }
      }

      // as the routes are deeply nested, directly mutating state objects
      for (const { route, method } of commonRouteMethods) {
        delete APIsOfFirstBranch[route][method];
        // delete the route itself if all the methods are common
        if (Object.keys(APIsOfFirstBranch[route]).length === 0)
          delete APIsOfFirstBranch[route];

        delete APIsOfSecondBranch[route][method];
        if (Object.keys(APIsOfSecondBranch[route]).length === 0)
          delete APIsOfSecondBranch[route];
      }

      // save distinct routes to local mono-repo server
      setSaveRouteMap(true);
    }
  };

  useEffect(() => {
    if (execute) {
      // disable button
      setExecute(true);

      const requestOptions = {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      };

      fetch("http://localhost:5000/openapi.json", requestOptions)
        .then((response) => {
          return response.text();
        })
        .then((text) => {
          // increase api call count
          // setExecutionCount((executionCount) => executionCount + 1);

          // parse response data
          const data = JSON.parse(text);
          const routes = data.paths;

          // test-log
          console.log(Object.keys(routes).length);

          // save route data to appropriate branch
          if (executionCount === 1) {
            setAPIsOfFirstBranch(routes);
            alert("Kindly switch your server branch now!");
          } else {
            setAPIsOfSecondBranch(routes);
          }
        })
        .then(() => {
          // perform one-to-one mapping to map missing routes
          // handle button dynamics
          if (executionCount < 2) {
            setExecute(false);
          }
        });
    }
  }, [execute]);

  useEffect(() => {
    // making async call to monorepo server
    if (saveRouteMap) {
      // const data = { APIsOfFirstBranch, APIsOfSecondBranch };
      const data: any = {};
      data[firstBranchName] = APIsOfFirstBranch;
      data[secondBranchname] = APIsOfSecondBranch;

      const requestBody = {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      };

      // finally saving data
      fetch("http://localhost:8000/save-data", requestBody)
        .then((response) => {
          return response.json();
        })
        .then((data) => {
          console.log(data);
        });
    }
  }, [saveRouteMap]);

  return (
    <div className="h-full flex flex-col gap-y-10 p-3">
      <header className="flex flex-row justify-center items-center">
        <h1 className="text-3xl w-[30%] bg-lime-50 rounded-2xl p-2 text-center">
          Abby's Here To Help!
        </h1>
      </header>

      {/* For branch names and URL */}
      <div className="flex flex-col gap-y-3">
        {/* One block */}
        <div className="flex flex-col gap-y-3">
          {/* Branch A */}
          <Field>
            <div className="flex flex-row gap-x-3.5 px-2 items-center">
              <FieldLabel htmlFor="input-demo-api-key">Branch A</FieldLabel>
              <Input
                id="input-demo-api-key"
                type={"text"}
                placeholder="migration-version..."
                className="w-[20%] min-w-52 max-w-64"
                ref={firstBranchRef}
              />
            </div>
          </Field>

          {/* Branch B */}
          {executionCount >= 1 && (
            <Field>
              <div className="flex flex-row gap-x-3.5 px-2 items-center">
                <FieldLabel htmlFor="input-demo-api-key">Branch B</FieldLabel>
                <Input
                  id="input-demo-api-key"
                  type={"text"}
                  placeholder="merged-backend..."
                  className="w-[20%] min-w-52 max-w-64"
                  ref={secondBranchRef}
                />
              </div>
            </Field>
          )}
        </div>

        {/* Button to fetch API Response */}
        {executionCount < 2 && (
          <Button
            className="w-[8%] min-w-20 max-w-24"
            variant={execute ? "secondary" : "abby"}
            onClick={handleExecute}
          >
            Execute
          </Button>
        )}

        {/* Compare Final Results */}
        {executionCount == 2 && (
          <Button
            className="w-[11%] min-w-20 max-w-48"
            variant={"abby"}
            onClick={mapMissingRoutes}
          >
            Compare Results
          </Button>
        )}
      </div>
    </div>
  );
}

export default App;
