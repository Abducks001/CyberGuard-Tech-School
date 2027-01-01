
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    assignmentId: string;
  }>;
};

export async function DELETE(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const { assignmentId } = await params;

    // Validate the assignment ID.
    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidPattern.test(assignmentId)) {
      return NextResponse.json(
        { error: "Invalid assignment ID." },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Verify the authenticated user.
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 }
      );
    }

    // Verify the user's staff role.
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (
      profileError ||
      !profile ||
      !["instructor", "admin", "super_admin"].includes(profile.role)
    ) {
      return NextResponse.json(
        { error: "You are not authorised to delete assignments." },
        { status: 403 }
      );
    }

    // Load the assignment and verify ownership.
    const { data: assignment, error: assignmentError } =
      await supabase
        .from("assignments")
        .select("id, instructor_id")
        .eq("id", assignmentId)
        .single();

    if (assignmentError || !assignment) {
      return NextResponse.json(
        { error: "Assignment not found or access denied." },
        { status: 404 }
      );
    }

    const isAdmin =
      profile.role === "admin" ||
      profile.role === "super_admin";

    if (!isAdmin && assignment.instructor_id !== user.id) {
      return NextResponse.json(
        { error: "You cannot delete another instructor's assignment." },
        { status: 403 }
      );
    }

    // Retrieve all uploaded evidence paths.
    const { data: submissions, error: submissionsError } =
      await supabase
        .from("assignment_submissions")
        .select("evidence_path")
        .eq("assignment_id", assignmentId);

    if (submissionsError) {
      return NextResponse.json(
        { error: "Unable to retrieve assignment evidence." },
        { status: 500 }
      );
    }

    const evidencePaths = [
      ...new Set(
        (submissions ?? [])
          .map((submission) => submission.evidence_path)
          .filter(
            (path): path is string =>
              typeof path === "string" &&
              path.startsWith("/") === false &&
              path.split("/").length === 3 &&
              path.split("/")[1] === assignmentId
          )
      ),
    ];

    // Delete uploaded evidence before deleting the assignment.
    if (evidencePaths.length > 0) {
      const { error: storageError } = await supabase.storage
        .from("assignment-evidence")
        .remove(evidencePaths);

      if (storageError) {
        return NextResponse.json(
          {
            error:
              "Evidence files could not be deleted. The assignment was not deleted.",
          },
          { status: 500 }
        );
      }
    }

    // Delete the assignment. Submission rows are removed by the
    // existing database cascade.
    const { error: deleteError } = await supabase
      .from("assignments")
      .delete()
      .eq("id", assignmentId);

    if (deleteError) {
      return NextResponse.json(
        {
          error:
            "Evidence was removed, but the assignment could not be deleted. Please contact an administrator.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Assignment deleted successfully.",
    });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
