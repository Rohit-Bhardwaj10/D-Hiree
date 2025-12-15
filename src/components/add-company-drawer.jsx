/* eslint-disable react/prop-types */
import { useState } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import useFetch from "@/hooks/use-fetch";
import { addNewCompany } from "@/api/apiCompanies";
import { BarLoader } from "react-spinners";
import { useEffect } from "react";
import { Building2, CheckCircle2 } from "lucide-react";

const schema = z.object({
  name: z.string().min(1, { message: "Company name is required" }),
});

const AddCompanyDrawer = ({ fetchCompanies }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(schema),
  });

  const {
    loading: loadingAddCompany,
    error: errorAddCompany,
    data: dataAddCompany,
    fn: fnAddCompany,
  } = useFetch(addNewCompany);

  const onSubmit = async (data) => {
    fnAddCompany({
      name: data.name,
    });
  };

  useEffect(() => {
    if (dataAddCompany?.length > 0) {
      fetchCompanies();
      reset();
      setIsOpen(false);
    }
  }, [dataAddCompany]);

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        <Button type="button" size="sm" variant="secondary">
          <Building2 className="w-4 h-4 mr-2" />
          Add Company
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Add a New Company
          </DrawerTitle>
        </DrawerHeader>
        <form className="flex flex-col gap-4 p-4 pb-0">
          {/* Company Name */}
          <div>
            <Input 
              placeholder="Company name (e.g., Acme Corp)" 
              {...register("name")} 
              className="text-lg"
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
            )}
          </div>

          {errorAddCompany?.message && (
            <p className="text-red-500">{errorAddCompany?.message}</p>
          )}
          
          {loadingAddCompany && (
            <div className="py-2">
              <p className="text-sm text-muted-foreground mb-2">
                Confirm the transaction in MetaMask...
              </p>
              <BarLoader width={"100%"} color="#36d7b7" />
            </div>
          )}

          {/* Add Button */}
          <Button
            type="button"
            onClick={handleSubmit(onSubmit)}
            variant="destructive"
            disabled={loadingAddCompany}
          >
            {loadingAddCompany ? "Adding to Blockchain..." : "Add Company"}
          </Button>
        </form>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button type="button" variant="secondary">
              Cancel
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default AddCompanyDrawer;
