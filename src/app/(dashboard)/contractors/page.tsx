import dynamic from "next/dynamic";

const ContractorList = dynamic(() => import("./ContractorsList"), {
  ssr: false,
});

const Page = () => {
  return <ContractorList />;
};

export default Page;
