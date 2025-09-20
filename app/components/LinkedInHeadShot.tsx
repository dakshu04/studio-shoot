import Preview from "./Preview";
import Upload from "./Uplaod";

export default function LinkedInHeadShot() {
    return(
        <div className="text-white">
            <div className="text-4xl font-bold text-center">LinkedIn Headshot Generator</div>
            <div className="grid grid-cols-2 mt-5">
                <div className=" cols-span-1 border-r border-gray-300 pl-4 pr-5 pb-3"><Upload /></div>

                <div className="pl-3 cols-span-1"><Preview /></div>
            </div>
        </div>
    )
}