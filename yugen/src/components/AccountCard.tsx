import { useNavigate } from "react-router-dom";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import { useAuth } from "../contexts/AuthContext";
import tempPFP from "../YugenAssits/Avatar_Placeholder.png";

const AccountCard = ({ account }: any) => {
  const { userInfo } = useAuth();
  const navigate = useNavigate();

  return (
    <div
      className="rounded-xl bg-surface text-foreground border border-border cursor-pointer
                 flex flex-col items-center p-2 w-[200px] h-[160px] transition-colors hover:border-foreground/30 overflow-hidden m-4"
      onClick={() => {
        if (userInfo?.username === account?.username) {
          navigate(`/profile`);
        } else {
          navigate(`/@?username=${encodeURIComponent(account?.username)}`);
        }
      }}
    >
      <img
        src={
          account?.pfp_path
            ? `https://pfps.try-yugen.com/${account.pfp_path}?t=${Date.now()}`
            : tempPFP
        }
        alt={account?.username}
        className="w-16 h-16 rounded-full border border-border object-cover mb-1"
      />

      <h3 className="text-xs font-medium text-foreground truncate w-full text-center">
        @{account?.username}
      </h3>

      <div className="flex justify-center items-center gap-2 text-muted text-[10px] my-1 w-full">
        <div className="flex items-center gap-1">
          <VideocamOutlinedIcon className="text-muted text-[12px]" />
          <span>{account?.films_count ?? 0}</span>
        </div>
        <div className="flex items-center gap-1">
          <GroupOutlinedIcon className="text-muted text-[12px]" />
          <span>{account?.sub_count ?? 0}</span>
        </div>
      </div>

      {account?.bio && (
        <div className="flex items-center justify-center w-full gap-1">
          <p className="text-muted text-[10px] truncate w-[70%]">
            {account?.bio.slice(0, 30)}
            {account?.bio.length > 30 ? "..." : ""}
          </p>
          <button
            className="text-muted hover:text-foreground underline text-[10px] flex-shrink-0 cursor-pointer transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              if (userInfo?.username === account?.username) {
                navigate("/profile?tab=info");
              } else {
                navigate(
                  `/@?username=${encodeURIComponent(
                    account?.username,
                  )}&tab=info`,
                );
              }
            }}
          >
            more
          </button>
        </div>
      )}
    </div>
  );
};

export default AccountCard;
