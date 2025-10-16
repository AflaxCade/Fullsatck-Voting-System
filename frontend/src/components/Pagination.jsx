import { Button } from "./ui/button";

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}) {
  return (
    <div className="flex flex-col space-y-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
      <div className="flex-1" />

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
            const pageItems = [];
            if (totalPages <= 5) {
              for (let i = 1; i <= totalPages; i++) {
                pageItems.push(i);
              }
            } else {
              let start = 1;
              if (currentPage > 4) {
                start = currentPage - 3;
              }

              if (start > totalPages - 4) {
                start = totalPages - 4;
              }

              for (let i = 0; i < 4; i++) {
                pageItems.push(start + i);
              }

              if (start + 3 < totalPages) {
                if (start + 3 < totalPages - 1) {
                  pageItems.push("...");
                }
                pageItems.push(totalPages);
              }
            }

            return pageItems.map((item, index) =>
              item === "..." ? (
                <span
                  key={`ellipsis-${index}`}
                  className="px-1 text-sm text-muted-foreground"
                >
                  ...
                </span>
              ) : (
                <Button
                  key={item}
                  variant={currentPage === item ? "default" : "outline"}
                  className="h-8 w-8 p-0"
                  onClick={() => onPageChange(item)}
                >
                  {item}
                </Button>
              )
            );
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
