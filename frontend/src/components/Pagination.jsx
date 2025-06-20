import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import React from "react";

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
  onItemsPerPageChange,
  itemsPerPageOptions = [5, 10, 20, 50],
}) {
  return (
    <div className="flex flex-col space-y-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
      <div className="flex items-center space-x-2">
        <p className="text-sm font-medium">Rows per page</p>
        <Select
          value={itemsPerPage.toString()}
          onValueChange={(value) => {
            onItemsPerPageChange(Number(value));
            onPageChange(1);
          }}
        >
          <SelectTrigger className="h-8 w-[70px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="top">
            {itemsPerPageOptions.map((option) => (
              <SelectItem key={option} value={option.toString()}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col items-center space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2">
        <div className="flex items-center space-x-1">
          {/* Previous button */}
          <Button
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <span className="sr-only">Go to previous page</span>
            {"<"}
          </Button>

          {/* Page numbers - simplified for mobile */}
          {(() => {
            const pages = [];
            const showEllipsis = totalPages > 5;

            if (!showEllipsis) {
              for (let i = 1; i <= totalPages; i++) {
                pages.push(
                  <Button
                    key={i}
                    variant={currentPage === i ? "default" : "outline"}
                    className="h-8 w-8 p-0"
                    onClick={() => onPageChange(i)}
                  >
                    {i}
                  </Button>
                );
              }
            } else {
              pages.push(
                <Button
                  key={1}
                  variant={currentPage === 1 ? "default" : "outline"}
                  className="h-8 w-8 p-0"
                  onClick={() => onPageChange(1)}
                >
                  1
                </Button>
              );
              if (currentPage > 2) {
                pages.push(
                  <span
                    key="ellipsis1"
                    className="px-1 text-sm text-muted-foreground"
                  >
                    ...
                  </span>
                );
              }
              if (currentPage !== 1 && currentPage !== totalPages) {
                pages.push(
                  <Button
                    key={currentPage}
                    variant="default"
                    className="h-8 w-8 p-0"
                    onClick={() => onPageChange(currentPage)}
                  >
                    {currentPage}
                  </Button>
                );
              }
              if (currentPage < totalPages - 1) {
                pages.push(
                  <span
                    key="ellipsis2"
                    className="px-1 text-sm text-muted-foreground"
                  >
                    ...
                  </span>
                );
              }
              if (totalPages > 1) {
                pages.push(
                  <Button
                    key={totalPages}
                    variant={currentPage === totalPages ? "default" : "outline"}
                    className="h-8 w-8 p-0"
                    onClick={() => onPageChange(totalPages)}
                  >
                    {totalPages}
                  </Button>
                );
              }
            }
            return pages;
          })()}

          {/* Next button */}
          <Button
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <span className="sr-only">Go to next page</span>
            {">"}
          </Button>
        </div>

        <div className="flex w-[100px] items-center justify-center text-sm font-medium">
          Page {currentPage} of {totalPages}
        </div>
      </div>
    </div>
  );
}
